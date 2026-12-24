"""Blender CLI preparation for the Lück Crafter. Changes are in-memory only."""

import math
import sys
import bmesh
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1 :]
output, pose, width, samples = args[:4]
scene = bpy.context.scene
objects = bpy.data.objects
door = ['SlidingDoor_R', 'HandleSlide_R', 'GlassSideF_R', 'GlassSideFFrit_R']
travel = Vector((-0.144, 1.395, 0))


def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()


def camera():
    cam = scene.camera = objects['Cam_Hero_Front']
    cam.location = (-6.4, -6.86, 1.80)
    aim(cam, (0, 1.90, 1.24))
    cam.data.lens = 42.816933
    cam.data.shift_x = -0.15975258
    cam.data.shift_y = -0.014366846
    cam.data.dof.use_dof = False


def light(name, pos, target, size, power, color=(1, 1, 1)):
    d = bpy.data.lights.new(name, 'AREA')
    d.energy = power
    d.shape = 'RECTANGLE'
    d.size, d.size_y = size
    d.color = color
    obj = objects.new(name, d)
    scene.collection.objects.link(obj)
    obj.location = pos
    aim(obj, target)
    return obj


def daylight(m):
    # Feathered rake of the high windows across the cove.
    t = m.node_tree

    def node(kind):
        return t.nodes.new('ShaderNode' + kind)

    g = node('NewGeometry')
    d = node('VectorMath')
    d.operation = 'DOT_PRODUCT'
    t.links.new(g.outputs['Position'], d.inputs[0])
    d.inputs[1].default_value = (0.40, -0.9165, -0.87)
    distance = node('MapRange')
    distance.inputs['From Min'].default_value = -12
    distance.inputs['From Max'].default_value = 10
    t.links.new(d.outputs['Value'], distance.inputs[0])
    ramp = node('ValToRGB')
    t.links.new(distance.outputs[0], ramp.inputs[0])
    ramp.color_ramp.interpolation = 'EASE'
    stops = [
        (-12, 0.66),
        (-10, 0.66),
        (-8.97, 0.28),
        (-8.5, 0.145),
        (-7.12, 0.145),
        (-6.35, 0.67),
        (-4.90, 0.67),
        (-4.22, 0.175),
        (-3.85, 0.175),
        (-3.12, 0.68),
        (-1.06, 0.68),
        (-0.54, 0.12),
        (0.23, 0.12),
        (0.75, 0.59),
        (3, 0.54),
        (4, 0.17),
        (10, 0.13),
    ]
    elements = ramp.color_ramp.elements
    for i, (p, value) in enumerate(stops):
        f = (p + 12) / 22
        e = elements[i] if i in (0, 1) else elements.new(f)
        e.position = f
        e.color = (value * 0.93, value * 1.03, value * 1.07, 1)
    bsdf = node('BsdfPrincipled')
    bsdf.inputs['Base Color'].default_value = (0.286, 0.335, 0.348, 1)
    bsdf.inputs['Roughness'].default_value = 0.79
    t.links.new(ramp.outputs[0], bsdf.inputs['Emission Color'])
    bsdf.inputs['Emission Strength'].default_value = 1.4
    xyz = node('SeparateXYZ')
    t.links.new(g.outputs['Position'], xyz.inputs[0])
    fade = node('MapRange')
    fade.interpolation_type = 'SMOOTHSTEP'
    fade.inputs['From Max'].default_value = 1.3
    t.links.new(xyz.outputs[2], fade.inputs[0])
    mix = node('MixShader')
    out = next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL')
    t.links.new(fade.outputs[0], mix.inputs[0])
    t.links.new(out.inputs[0].links[0].from_socket, mix.inputs[1])
    t.links.new(bsdf.outputs[0], mix.inputs[2])
    t.links.new(mix.outputs[0], out.inputs[0])


def studio():
    for obj in bpy.data.collections['Scene'].objects:
        obj.hide_render = True
    for obj in objects:
        if obj.type == 'LIGHT':
            obj.hide_render = True
    bg = scene.world.node_tree.nodes.get('Background')
    bg.inputs[0].default_value = (0.20, 0.24, 0.285, 1)
    bg.inputs[1].default_value = 0.25
    # Seamless sweep, with a satin polished concrete floor.
    sections = (
        [(-24, 0)]
        + [(4.8 + 2.8 * math.sin(i * math.pi / 80), 2.8 * (1 - math.cos(i * math.pi / 80))) for i in range(41)]
        + [(7.6, 18)]
    )
    points = [(0.40 * x + 0.9165 * y, -0.9165 * x + 0.40 * y + 2, z) for y, z in sections for x in (-35, 35)]
    faces = [(n, n + 1, n + 3, n + 2) for n in range(0, len(points) - 2, 2)]
    mesh = bpy.data.meshes.new('Cyclorama')
    mesh.from_pydata(points, [], faces)
    obj = objects.new('Cyclorama', mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(bpy.data.materials['floor_polished'])
    daylight(mesh.materials[0])
    for f in mesh.polygons:
        f.use_smooth = True
    light('Key', (-4.3, -1.7, 6.1), (0, 1.3, 1), (5.8, 3.8), 440, (1, 0.99, 0.96))
    light('Front', (1.5, -5.5, 4.2), (0, 0, 1), (5.6, 2.4), 260, (0.90, 0.96, 1))
    light('Long strip', (-2.2, 2.2, 4.4), (0, 1.7, 1), (0.65, 7.4), 135)
    light('Rim', (2.4, 4.8, 5.6), (0, 1.9, 1), (3.4, 1.1), 520, (0.82, 0.95, 1))
    light('Wash', (2, 2, 4.0), (5.0, 7.8, 1.4), (4.8, 1.1), 195, (0.91, 1, 1))
    light('Edge', (-1.5, 7, 3.8), (-0.8, 3, 1.5), (4, 0.5), 205, (0.9, 0.97, 1))
    light('Wall', (-0.4, 4, 4.2), (-0.4, 10, 2.0), (8, 3), 420, (0.94, 1, 1))
    light('Side softbox', (-4.3, 7.87, 3.54), (-0.92, 1.7, 1.65), (8, 1.75), 48, (0.88, 0.96, 1))
    light('Side kicker', (-4.3, 7.87, 2.52), (-0.92, 1.7, 1.65), (7, 0.036), 2.6)
    light('Glass fill', (5, -0.5, 7.3), (0, 0.2, 1.4), (7, 3), 54, (0.87, 0.95, 1))
    light('Hood', (3.5, -4, 2.7), (0, -1, 1), (2, 0.24), 50)
    light('Lamps', (-3, -8, 2.5), (-0.8, -1, 1), (1.3, 2), 155)
    light('Bounce', (-5.4, -1.7, 1.7), (-1, 1, 1.1), (5, 2.4), 148, (0.92, 0.98, 1))
    light('Cyc fill', (-3.2, 3.8, 3.65), (-0.5, 2, 1.35), (4.8, 2), 110)
    light('Badge', (3.7, -5.7, 1.8), (0, -1, 0.88), (2, 2.4), 175)
    light('Cabin softbox', (-1.9, -6.8, 3.7), (0, 0, 0.7), (5, 0.38), 120)


def setup():
    c, r = scene.cycles, scene.render
    pref = bpy.context.preferences.addons['cycles'].preferences
    if sys.platform == 'darwin':
        pref.compute_device_type = 'METAL'
        pref.get_devices()
        for d in pref.devices:
            d.use = d.type == 'METAL'
        c.device = 'GPU'
    r.engine = 'CYCLES'
    r.resolution_x, r.resolution_y, r.resolution_percentage = int(width), int(width) * 3 // 5, 100
    r.pixel_aspect_x = r.pixel_aspect_y = 1
    r.use_persistent_data = False
    r.use_border = r.use_crop_to_border = False
    if pose in ('open', 'cabin') and 'crop' in args:
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x = 0.4, 0.70
        r.border_min_y, r.border_max_y = 0.15, 0.75
    r.film_transparent = False
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGB'
    r.image_settings.color_depth = '8'
    r.filepath = output + '.png'
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.denoising_prefilter = 'ACCURATE'
    c.max_bounces = 10
    c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces = 4, 5, 16
    c.samples = int(samples)
    c.use_adaptive_sampling = True
    c.adaptive_min_samples = min(16, c.samples)
    c.adaptive_threshold = 0.016
    scene.view_settings.view_transform = 'Khronos PBR Neutral'
    scene.view_settings.exposure = -0.75


def box(name, centre, size, mat, radius=0.006, tilt=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler.y = tilt
    obj.data.materials.append(bpy.data.materials[mat])
    mod = obj.modifiers.new('Fillet', 'BEVEL')
    mod.width = radius
    mod.segments = 3
    return obj


def aperture():
    # The source mesh has continuous interior panels behind the sliding door.
    for name in ('BackSide_R', 'WallUpper_R', 'WallLower_R'):
        obj = objects[name]
        obj.data = obj.data.copy()
        mesh = bmesh.new()
        mesh.from_mesh(obj.data)
        for y in (1.49, 2.88):
            bmesh.ops.bisect_plane(
                mesh, geom=mesh.verts[:] + mesh.edges[:] + mesh.faces[:], plane_co=(0, y, 0), plane_no=(0, 1, 0)
            )
        bmesh.ops.delete(
            mesh, geom=[f for f in mesh.faces if 1.49 < f.calc_center_median().y < 2.88], context='FACES'
        )
        mesh.to_mesh(obj.data)
        mesh.free()
    # Lined jambs, rubber seals and an inset step with an aluminium nosing.
    for y, sign in ((1.48, 1), (2.90, -1)):
        for x, z, h, tilt in ((-0.88, 0.85, 0.96, 0), (-0.831, 1.702, 0.80, 0.131)):
            box('Jamb', (x, y, z), (0.125, 0.101, h), 'paint', 0.012, tilt)
            box('Gasket', (x - 0.026, y + 0.048 * sign, z), (0.085, 0.032, h), 'rubber', 0.012, tilt)
            box('Trim', (x + 0.035, y + 0.045 * sign, z), (0.071, 0.061, h), 'int_dark', 0.016, tilt)
    box('Top rail', (-0.791, 2.186, 2.090), (0.117, 1.48, 0.080), 'paint', 0.013)
    box('Upper gasket', (-0.825, 2.186, 2.055), (0.03, 1.4, 0.035), 'rubber', 0.011)
    box('Riser', (-0.849, 2.19, 0.526), (0.152, 1.41, 0.25), 'int_dark', 0.025)
    box('Footplate', (-0.872, 2.19, 0.416), (0.158, 1.385, 0.062), 'plastic', 0.013)
    box('Nosing', (-0.93, 2.19, 0.445), (0.025, 1.339, 0.014), 'alu', 0.004)
    box('Threshold', (-0.909, 2.185, 0.634), (0.055, 1.382, 0.056), 'rubber', 0.009)
    box('Scuff plate', (-0.903, 2.185, 0.647), (0.057, 1.34, 0.022), 'alu', 0.005)
    for i in range(13):
        box('Scuff ribs', (-0.934, 1.61 + 0.095 * i, 0.633), (0.008, 0.015, 0.029), 'plastic', 0.002)
    box('Grab bar', (-0.796, 2.793, 1.454), (0.033, 0.035, 0.43), 'int_dark', 0.016)
    for z in (1.26, 1.65):
        box('Mount', (-0.796, 2.835, z), (0.044, 0.094, 0.048), 'int_dark', 0.012)
    # Give the leading edge of the moving panel depth at oblique angles.
    for x, y, z, h, tilt in ((-0.915, 1.462, 0.85, 0.930, -0.015), (-0.867, 1.514, 1.699, 0.786, 0.134)):
        edge = box('Door return', (x, y, z), (0.064, 0.061, h), 'paint', 0.008, tilt)
        door.append(edge.name)
        seal = box('Sliding seal', (x + 0.029, y + 0.002, z), (0.018, 0.064, h), 'rubber', 0.008, tilt)
        door.append(seal.name)


def van():
    # Allow access to the third row by using the existing two-seat bench as the first row behind the cab.
    objects['Bench1_3'].hide_render = True
    objects['BenchFrame1'].data = objects['BenchFrame2'].data.copy()
    objects['BenchFrame1'].location += Vector((0.04, -0.86, 0))
    aperture()
    if pose in ('open', 'cabin'):
        light('Entry light', (-0.44, 1.58, 2.02), (0.1, 2.54, 0.8), (0.65, 0.38), 18, (1, 0.96, 0.93))
        light('Courtesy light', (-0.42, 2.6, 2.1), (0, 3.2, 1.3), (0.45, 0.2), 12)
        light('Open door bounce', (-1.90, 1.86, 1.77), (0, 2.5, 1.35), (1.4, 1.1), 38).visible_glossy = False
    for name in door:
        if pose == 'open':
            objects[name].location += travel
        elif pose == 'cabin':
            objects[name].hide_render = True


def export_model():
    import numpy as np
    from bpy_extras.object_utils import world_to_camera_view

    # Collapse the source assembly into draw calls, keeping the sliding components distinct.
    parts = {}
    depsgraph = bpy.context.evaluated_depsgraph_get()
    for obj in list(scene.objects):
        if obj.type != 'MESH' or obj.hide_render:
            continue
        if obj.name == 'Cyclorama':
            group = 'Studio'
        elif obj.name in door:
            group = (
                'Handle'
                if obj.name == 'HandleSlide_R'
                else 'DoorGlass' if obj.name == 'GlassSideF_R' else 'Door'
            )
        elif obj.name in ('Windscreen', 'DoorGlass_R', 'GlassSideR_R'):
            group = 'Windows'
        elif obj.name.startswith('Wheel_'):
            group = 'Wheels'
        elif obj.active_material and obj.active_material.name.startswith('paint'):
            group = 'Paint'
        else:
            group = 'Body'
        mesh = obj.evaluated_get(depsgraph).data
        points = np.empty((len(mesh.vertices), 3), np.float32)
        mesh.vertices.foreach_get('co', points.ravel())
        matrix = np.array(obj.matrix_world)
        points = points @ matrix[:3, :3].T + matrix[:3, 3]
        faces = np.empty((len(mesh.loop_triangles), 3), np.int32)
        mesh.loop_triangles.foreach_get('vertices', faces.ravel())
        parts.setdefault(group, []).append((points, faces))
    bpy.ops.object.select_all(action='DESELECT')
    for name, pieces in parts.items():
        vertices = np.concatenate([p for p, f in pieces]).astype(np.float32)
        indices = []
        start = 0
        for p, f in pieces:
            indices.append(f + start)
            start += len(p)
        faces = np.concatenate(indices)
        mesh = bpy.data.meshes.new(name)
        mesh.vertices.add(len(vertices))
        mesh.vertices.foreach_set('co', vertices.ravel())
        mesh.loops.add(faces.size)
        mesh.loops.foreach_set('vertex_index', faces.ravel())
        mesh.polygons.add(len(faces))
        mesh.polygons.foreach_set('loop_start', np.arange(0, faces.size, 3, dtype=np.int32))
        mesh.update(calc_edges=True)
        obj = objects.new(name, mesh)
        scene.collection.objects.link(obj)
        obj.select_set(True)
        print(name, len(vertices), len(faces))
    for delta in (Vector((0, 0, 0)), travel):
        p = Vector((-1.012, 1.562, 1.282)) + delta
        uv = world_to_camera_view(scene, scene.camera, p)
        print('Handle coords (left, top)', uv.x, 1 - uv.y)
    bpy.ops.export_scene.gltf(
        filepath=output + '.glb',
        use_selection=True,
        export_format='GLB',
        export_normals=False,
        export_texcoords=False,
        export_materials='NONE',
        export_animations=False,
        export_yup=True,
    )


camera()
studio()
van()
setup()
bpy.context.view_layer.update()
if pose == 'studio':
    # Keep the contact shadows and floor reflections for the live 3D foreground.
    for obj in scene.objects:
        if obj.type == 'MESH' and obj.name != 'Cyclorama':
            obj.visible_camera = False
if pose == 'model':
    export_model()
else:
    bpy.ops.render.render(write_still=True)
