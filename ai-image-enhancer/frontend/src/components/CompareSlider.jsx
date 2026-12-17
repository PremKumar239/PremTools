import { useEffect, useRef, useState } from 'react'

const LOUPE_SIZE = 132
const LOUPE_ZOOM = 2.5

function CompareSlider({ beforeSrc, afterSrc, onAfterLoad }) {
  const frameRef = useRef(null)
  const [position, setPosition] = useState(55)
  const [dragging, setDragging] = useState(false)
  const [loupe, setLoupe] = useState({ x: 0.72, y: 0.62, frameW: 0, frameH: 0 })

  const readFrame = () => frameRef.current?.getBoundingClientRect()

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined

    const syncSize = () => {
      const rect = frame.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      setLoupe((previous) => ({
        ...previous,
        frameW: rect.width,
        frameH: rect.height,
      }))
    }

    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [afterSrc, beforeSrc])

  const moveSlider = (clientX) => {
    const rect = readFrame()
    if (!rect?.width) return
    const next = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.min(98, Math.max(2, next)))
  }

  const moveLoupe = (clientX, clientY) => {
    const rect = readFrame()
    if (!rect?.width || !rect?.height) return
    const x = Math.min(0.98, Math.max(0.02, (clientX - rect.left) / rect.width))
    const y = Math.min(0.98, Math.max(0.02, (clientY - rect.top) / rect.height))
    setLoupe({ x, y, frameW: rect.width, frameH: rect.height })
  }

  const ensureFrameSize = () => {
    const rect = readFrame()
    if (!rect?.width) return
    setLoupe((previous) =>
      previous.frameW === rect.width && previous.frameH === rect.height
        ? previous
        : { ...previous, frameW: rect.width, frameH: rect.height },
    )
  }

  const loupePixelX = loupe.x * loupe.frameW
  const loupePixelY = loupe.y * loupe.frameH
  const loupeLeft =
    loupe.frameW > 0
      ? Math.min(
          loupe.frameW - LOUPE_SIZE - 12,
          Math.max(12, loupePixelX + 20),
        )
      : 0
  const loupeTop =
    loupe.frameH > 0
      ? Math.min(
          loupe.frameH - LOUPE_SIZE - 12,
          Math.max(12, loupePixelY - LOUPE_SIZE - 16),
        )
      : 0

  return (
    <div
      ref={frameRef}
      className="relative aspect-[4/3] w-full cursor-crosshair overflow-hidden rounded-[28px] bg-zinc-900 select-none"
      onPointerEnter={(event) => {
        ensureFrameSize()
        moveLoupe(event.clientX, event.clientY)
      }}
      onPointerDown={(event) => {
        ensureFrameSize()
        const rect = readFrame()
        if (!rect?.width) return
        const xPct = ((event.clientX - rect.left) / rect.width) * 100
        // Grab the divider when clicking near it; otherwise just update the loupe.
        if (Math.abs(xPct - position) < 8) {
          event.currentTarget.setPointerCapture(event.pointerId)
          setDragging(true)
          moveSlider(event.clientX)
        }
        moveLoupe(event.clientX, event.clientY)
      }}
      onPointerMove={(event) => {
        moveLoupe(event.clientX, event.clientY)
        if (dragging || event.currentTarget.hasPointerCapture(event.pointerId)) {
          moveSlider(event.clientX)
        }
      }}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
    >
      <img
        src={afterSrc}
        alt="Enhanced image"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        onLoad={(event) => {
          ensureFrameSize()
          onAfterLoad?.({
            width: event.currentTarget.naturalWidth,
            height: event.currentTarget.naturalHeight,
          })
        }}
      />
      <img
        src={beforeSrc}
        alt="Original image"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />

      <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        Before
      </span>
      <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        After
      </span>

      <div
        className="pointer-events-none absolute inset-y-0 z-10"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-white" />
        <div className="absolute top-1/2 -ml-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xs font-bold text-black shadow-lg">
          ↔
        </div>
      </div>

      {loupe.frameW > 0 ? (
        <div
          className="pointer-events-none absolute z-20 overflow-hidden rounded-full border-2 border-white shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
          style={{
            width: LOUPE_SIZE,
            height: LOUPE_SIZE,
            left: loupeLeft,
            top: loupeTop,
          }}
        >
          <div
            className="absolute"
            style={{
              width: loupe.frameW,
              height: loupe.frameH,
              left: LOUPE_SIZE / 2 - loupePixelX * LOUPE_ZOOM,
              top: LOUPE_SIZE / 2 - loupePixelY * LOUPE_ZOOM,
              transform: `scale(${LOUPE_ZOOM})`,
              transformOrigin: '0 0',
            }}
          >
            <img
              src={afterSrc}
              alt=""
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default CompareSlider
