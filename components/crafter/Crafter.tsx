'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import Image from 'next/image'
import { ChevronLeft } from 'lucide-react'
import type { CrafterScene } from './scene'
import styles from './Crafter.module.css'

type Drag = {
  id: number
  target: Element
  x: number
  y: number
  distance: number
  start: number
  progress: number
}

// The still images use a fixed camera, so their handle travels slightly less than in 3D.
const fallbackTravel = .09432

export default function Crafter() {
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const poster = useRef<HTMLImageElement>(null)
  const grip = useRef<HTMLDivElement>(null)
  const scene = useRef<CrafterScene>()
  const drag = useRef<Drag>()
  const suppressClick = useRef(false)
  const opened = useRef(false)
  const [open, setOpen] = useState(false)
  const [live, setLive] = useState(false)
  const [dragging, setDragging] = useState(false)

  const moveDoor = useCallback((next: boolean, settle = false) => {
    opened.current = next
    scene.current?.setOpen(next, settle)
    setOpen(next)
  }, [])

  const endDrag = useCallback((drop: boolean) => {
    const gesture = drag.current
    if (!gesture) return
    drag.current = undefined
    const moved = suppressClick.current
    if (!drop) {
      suppressClick.current = true
      if (gesture.target.hasPointerCapture(gesture.id)) gesture.target.releasePointerCapture(gesture.id)
    }
    stage.current?.style.removeProperty('--slide')
    setDragging(false)
    moveDoor(drop && moved ? gesture.progress >= .5 : opened.current, moved)
  }, [moveDoor])

  useEffect(() => {
    const surface = canvas.current!
    const trigger = grip.current!
    const image = poster.current!
    const controller = new AbortController()
    const cancelDrag = () => endDrag(false)

    function changeTrack(gesture: Drag, distance: number) {
      // Preserve the pixel displacement under the pointer when the renderer changes.
      if (suppressClick.current) {
        const scale = gesture.distance / distance
        gesture.start *= scale
        gesture.progress = Math.min(1, gesture.progress * scale)
      }
      gesture.distance = distance
    }

    function fallback() {
      controller.abort()
      scene.current?.dispose()
      scene.current = undefined
      trigger.style.removeProperty('left')
      trigger.style.removeProperty('top')
      if (drag.current) {
        changeTrack(drag.current, surface.clientWidth * fallbackTravel)
        stage.current?.style.setProperty('--slide', String(drag.current.progress))
      }
      setLive(false)
    }

    async function init() {
      // Keep the first render useful on slow connections and machines without WebGL.
      if (!window.WebGL2RenderingContext || !window.createImageBitmap) return
      const context = surface.getContext('webgl2', { antialias: true, powerPreference: 'low-power' })
      if (!context) return
      const { createScene } = await import('./scene')
      if (controller.signal.aborted) return
      const result = await createScene(context, image, trigger, () => opened.current, controller.signal)
      if (!result) return
      if (controller.signal.aborted) return result.dispose()
      scene.current = result
      if (drag.current) {
        changeTrack(drag.current, result.hold().distance)
        result.seek(drag.current.progress)
      }
      setLive(true)
    }

    // The poster already shows the closed van; the scene only adds the moving door. So its 600 KB wait
    // until the page has loaded, or until someone reaches for the door.
    let started = false
    function start() {
      if (started || controller.signal.aborted) return
      started = true
      init().catch(() => { if (!controller.signal.aborted) fallback() })
    }
    // Safari has no requestIdleCallback.
    const startWhenIdle = () => { 'requestIdleCallback' in window ? requestIdleCallback(start) : setTimeout(start, 200) }

    const once = { once: true, signal: controller.signal }
    if (document.readyState === 'complete') startWhenIdle()
    else window.addEventListener('load', startWhenIdle, once)
    trigger.addEventListener('pointerenter', start, once)
    trigger.addEventListener('focusin', start, once)
    surface.addEventListener('webglcontextlost', fallback)
    window.addEventListener('blur', cancelDrag)
    return () => {
      controller.abort()
      surface.removeEventListener('webglcontextlost', fallback)
      window.removeEventListener('blur', cancelDrag)
      scene.current?.dispose()
      scene.current = undefined
    }
  }, [endDrag])

  function grab(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current || !(event.target instanceof Element)) return
    // Capture on the original target so a normal tap still reaches the button.
    event.target.setPointerCapture(event.pointerId)
    const { progress, distance } = scene.current?.hold() ?? {
      progress: Number(opened.current),
      distance: stage.current!.clientWidth * fallbackTravel,
    }
    drag.current = {
      id: event.pointerId, target: event.target, x: event.clientX, y: event.clientY,
      distance, start: progress, progress,
    }
    suppressClick.current = false
  }

  function slide(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current
    if (!gesture || event.pointerId !== gesture.id) return
    const dx = gesture.x - event.clientX
    if (!suppressClick.current) {
      const dy = Math.abs(event.clientY - gesture.y)
      if (Math.max(Math.abs(dx), dy) < 6) return
      if (dy > Math.abs(dx)) return endDrag(false)
      suppressClick.current = true
    }
    const progress = Math.max(0, Math.min(1, gesture.start + dx / gesture.distance))
    if (progress === gesture.progress) return
    gesture.progress = progress
    if (!dragging) setDragging(true)
    if (scene.current) scene.current.seek(progress)
    else stage.current!.style.setProperty('--slide', String(progress))
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== drag.current?.id) return
    const drop = event.type === 'pointerup'
    if (drop) slide(event)
    endDrag(drop)
  }

  const action = open ? 'Schiebetür schließen' : 'Schiebetür öffnen'
  return (
    <div ref={stage} className={styles.stage} data-open={open} data-live={live} data-dragging={dragging}>
      <div className={styles.art}>
        {/* Use the exact precompressed WebPs as the color maps on the mesh. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={poster}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          src="/crafter/crafter.webp"
          srcSet="/crafter/crafter-xs.webp 1280w, /crafter/crafter-sm.webp 1800w, /crafter/crafter-md.webp 2400w, /crafter/crafter.webp 3600w"
          sizes="(max-width: 672px) 174vw, (max-width: 959px) 1170px, (min-width: 1920px) 1920px, 100vw"
          width="3600"
          height="2160"
          alt={open ? 'Lück VW Crafter mit geöffneter Schiebetür und Einstieg' : 'Weißer VW Crafter von Lück Mietservice 24 mit neun Sitzplätzen'}
        />
        {!live && (open || dragging) && (
          <Image
            className={styles.open}
            src={dragging ? '/crafter/cabin.webp' : '/crafter/open.webp'}
            width={1080}
            height={1296}
            unoptimized
            loading="eager"
            alt=""
          />
        )}
        <canvas aria-hidden="true" ref={canvas} />
      </div>
      <div
        ref={grip}
        className={styles.door}
        onPointerDown={grab}
        onPointerMove={slide}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        <button
          type="button"
          className={styles.handle}
          onClick={event => {
            if (!event.detail || !suppressClick.current) moveDoor(!opened.current)
          }}
          aria-label={action}
          aria-expanded={open}
        >
          <span className={styles.marker} aria-hidden>
            <ChevronLeft size={14} strokeWidth={3} />
          </span>
          <span className={styles.hint} aria-hidden>{action}</span>
        </button>
      </div>
    </div>
  )
}
