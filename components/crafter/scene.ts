import {
  Box3, DoubleSide, Group, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Scene,
  ShaderMaterial, Texture, TextureLoader, Vector3, WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

// Match the Blender camera's 36 mm sensor and lens shift. Coordinates in the GLB are Y-up, in metres.
const aspect = 5 / 3
const travel = new Vector3(-0.144, 0, -1.395)
const smooth = (t: number) => t * t * (3 - 2 * t)

function studioCamera() {
  const fov = 2 * Math.atan(18 / (aspect * 42.816933)) * 180 / Math.PI
  const camera = new PerspectiveCamera(fov, aspect, 0.1, 50)
  camera.position.set(-6.4, 1.8, 6.86)
  camera.lookAt(0, 1.24, -1.9)
  camera.setViewOffset(1, 1 / aspect, -0.15975258, 0.014366846, 1, 1 / aspect)
  camera.updateMatrixWorld()
  return camera
}

// Fixed-view projective lightmaps preserve the Cycles paint, lettering and reflections.
// Both sets of coordinates stay attached to the door vertices throughout their travel.
const vertexShader = `
  uniform mat4 projector;
  uniform vec3 offset;
  uniform vec3 travel;
  varying vec4 closedClip;
  varying vec4 openClip;
  varying vec3 world;

  void main() {
    vec4 point = modelMatrix * vec4(position, 1.);
    world = point.xyz;
    vec4 rest = point;
    #ifdef SLIDING
      rest.xyz -= offset;
    #endif
    closedClip = projector * rest;
    openClip = projector * (rest + vec4(travel, 0.));
    gl_Position = projectionMatrix * viewMatrix * point;
  }
`

const fragmentShader = `
  uniform sampler2D closedMap;
  uniform sampler2D cabinMap;
  uniform sampler2D openMap;
  uniform float progress;
  uniform vec3 offset;
  varying vec4 closedClip;
  varying vec4 openClip;
  varying vec3 world;

  vec2 projectUV(vec4 p) {
    return p.xy / p.w * .5 + .5;
  }

  // The door lightmaps cover only the part of the frame affected by the moving panel.
  vec2 patchUV(vec2 uv) {
    return (uv - vec2(.4, .15)) / vec2(.3, .6);
  }

  void main() {
    vec2 uv = projectUV(closedClip);
    vec3 color = texture2D(closedMap, uv, -.55).rgb;
    #ifdef SLIDING
      vec3 opened = texture2D(openMap, patchUV(projectUV(openClip)), -.55).rgb;
      color = mix(color, opened, progress);
    #else
      vec2 region = patchUV(uv);
      vec2 edge = min(region, 1. - region);
      float feather = smoothstep(0., .08, min(edge.x, edge.y));
      vec3 inside = texture2D(cabinMap, region, -.55).rgb;
      // The jamb is revealed first, then the courtesy light fills the cabin.
      float aperture = smoothstep(.49, .505, uv.x) * (1. - smoothstep(.60, .614, uv.x));
      // Fade across the top rail so the cabin shadow never reaches the roof.
      aperture *= 1. - smoothstep(2.05, 2.13, world.y);
      float light = smoothstep(0., .76, progress);
      float depth = smoothstep(-.86, -.74, world.x);
      inside *= 1. - .38 * depth * aperture * (1. - light);
      float reveal = mix(light, smoothstep(0., .025, progress), aperture);
      color = mix(color, inside, feather * reveal);
      float rail = -world.z + offset.z;
      float behind = smoothstep(1.38, 1.55, rail) * (1. - smoothstep(2.98, 3.17, rail));
      float side = (1. - smoothstep(-.86, -.68, world.x)) * smoothstep(.3, .5, world.y) * (1. - smoothstep(2., 2.2, world.y));
      color *= 1. - .24 * behind * side * smoothstep(0., .16, progress);
    #endif
    // Lightmaps are display-referred sRGB, with Blender's highlight roll-off already baked in.
    gl_FragColor = vec4(color, 1.);
  }
`

export type CrafterScene = {
  hold: () => { progress: number; distance: number }
  seek: (progress: number) => void
  setOpen: (open: boolean, settle?: boolean) => void
  dispose: () => void
}

export async function createScene(
  context: WebGL2RenderingContext,
  poster: HTMLImageElement,
  grip: HTMLDivElement,
  initiallyOpen: () => boolean,
  signal: AbortSignal,
): Promise<CrafterScene | undefined> {
  const loader = new TextureLoader().setPath('/crafter/')
  const [model, backdrop, cabin, open, bitmap] = await Promise.all([
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/crafter/crafter.glb'),
    loader.loadAsync('studio.webp'),
    loader.loadAsync('cabin.webp'),
    loader.loadAsync('open.webp'),
    // Reuse the preloaded responsive image at the actual resolution chosen by the browser.
    poster.decode().then(() => createImageBitmap(poster, { imageOrientation: 'flipY' })),
  ])
  if (signal.aborted) {
    bitmap.close()
    return
  }

  const canvas = context.canvas as HTMLCanvasElement
  const closed = new Texture(bitmap)
  closed.needsUpdate = true
  const scene = new Scene()
  const camera = studioCamera()
  const origin = camera.position.clone()
  const dolly = camera.getWorldDirection(new Vector3()).multiplyScalar(.33)
  const door = new Group()
  const uniforms = {
    projector: { value: new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse) },
    travel: { value: travel },
    offset: { value: door.position },
    progress: { value: 0 },
    closedMap: { value: closed },
    openMap: { value: open },
    cabinMap: { value: cabin },
  }
  const options = { vertexShader, fragmentShader, uniforms, side: DoubleSide }
  const bodyMaterial = new ShaderMaterial(options)
  const doorMaterial = new ShaderMaterial({ ...options, defines: { SLIDING: 1 } })
  const studioMaterial = new ShaderMaterial({
    vertexShader,
    fragmentShader: `
      varying vec4 closedClip;
      uniform sampler2D studioMap;
      void main() {
        vec2 uv = closedClip.xy / closedClip.w * .5 + .5;
        gl_FragColor = texture2D(studioMap, uv);
      }
    `,
    uniforms: { ...uniforms, studioMap: { value: backdrop } },
    side: DoubleSide,
  })
  const van = model.scene
  const studio = van.getObjectByName('Studio')!
  scene.add(van, door, studio)
  for (const name of ['Door', 'DoorGlass', 'Handle']) {
    door.add(van.getObjectByName(name)!)
  }
  const bounds = new Box3().setFromObject(door.getObjectByName('Handle')!)
  const handle = bounds.getCenter(new Vector3())
  handle.x = bounds.min.x
  for (const [group, material] of [[van, bodyMaterial], [door, doorMaterial], [studio, studioMaterial]] as const) {
    group.traverse(object => {
      if (object instanceof Mesh) {
        object.material.dispose()
        object.material = material
      }
    })
  }

  // Soft contact shadow on the studio floor, underneath the sliding panel.
  const shadow = new Mesh(new PlaneGeometry(1.25, 2.52), new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv * 2. - 1.;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 coord;
      uniform float progress;
      void main() {
        float shade = 1. - smoothstep(.1, 1., length(coord));
        gl_FragColor = vec4(.04,.07,.07,shade * progress * .23);
      }
    `,
  }))
  shadow.rotation.x = -Math.PI / 2
  scene.add(shadow)

  const renderer = new WebGLRenderer({ canvas, context })
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const offset = new Vector3()
  const cameraOffset = new Vector3()
  const projected = new Vector3()
  let target = initiallyOpen() ? 1 : 0
  let time = target
  let frame = 0
  let lastTime = 0
  let duration = 1100
  let held = false

  function samplePose(t: number) {
    // Rollers first clear the jamb, then travel along the side rail.
    const slide = smooth(Math.max(0, (t - .09) / .91))
    const out = smooth(Math.min(1, t / .31))
    offset.set(travel.x * out, 0, travel.z * slide)
    cameraOffset.copy(dolly).multiplyScalar(reduced.matches ? 0 : smooth(t))
    // The camera only translates. Use the fixed projector without moving the scene during a search.
    return projected.copy(handle).add(offset).sub(cameraOffset).applyMatrix4(uniforms.projector.value)
  }

  const closedX = samplePose(0).x
  let travelX = 0

  function timeAt(progress: number) {
    if (progress === 0 || progress === 1) return progress
    // Invert the eased, perspective-projected path so the handle follows the pointer.
    const x = closedX - travelX * progress
    let low = 0
    let high = 1
    for (let i = 0; i < 12; i++) {
      const mid = (low + high) / 2
      if (samplePose(mid).x > x) low = mid
      else high = mid
    }
    return (low + high) / 2
  }

  function draw() {
    samplePose(time)
    door.position.copy(offset)
    camera.position.copy(origin).add(cameraOffset)
    uniforms.progress.value = smooth(time)
    shadow.position.set(-.94 + door.position.x, .004, -2.18 + door.position.z)
    grip.style.left = `${(1 + projected.x) * 50}%`
    grip.style.top = `${(1 - projected.y) * 50}%`
    renderer.render(scene, camera)
  }

  function tick(now: number) {
    frame = 0
    if (!held) {
      const step = Math.max(0, now - lastTime) / duration
      lastTime = now
      time = reduced.matches ? target : target ? Math.min(1, time + step) : Math.max(0, time - step)
    }
    draw()
    if (!held && time !== target) frame = requestAnimationFrame(tick)
  }

  function resize() {
    const width = Math.min(3200, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)))
    if (!width) return
    renderer.setSize(width, Math.round(width / aspect), false)
    draw()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  resize()

  return {
    hold() {
      held = true
      travelX = closedX - samplePose(1).x
      const progress = (closedX - samplePose(time).x) / travelX
      return { progress, distance: travelX * canvas.clientWidth / 2 }
    },
    seek(progress) {
      time = timeAt(progress)
      if (!frame) frame = requestAnimationFrame(tick)
    },
    setOpen(open, settle = false) {
      held = false
      target = open ? 1 : 0
      duration = settle ? 600 : 1100
      lastTime = performance.now()
      if (!frame && time !== target) frame = requestAnimationFrame(tick)
    },
    dispose() {
      observer.disconnect()
      cancelAnimationFrame(frame)
      scene.traverse(object => {
        if (object instanceof Mesh) object.geometry.dispose()
      })
      for (const resource of [bodyMaterial, doorMaterial, studioMaterial, shadow.material, backdrop, closed, cabin, open]) {
        resource.dispose()
      }
      bitmap.close()
      renderer.dispose()
    },
  }
}
