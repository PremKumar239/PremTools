import { useRef, useState } from 'react'

function CompareSlider({ beforeSrc, afterSrc, onAfterLoad }) {
  const frameRef = useRef(null)
  const [position, setPosition] = useState(62)

  const moveTo = (clientX) => {
    const rect = frameRef.current?.getBoundingClientRect()
    if (!rect?.width) return
    const next = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.min(98, Math.max(2, next)))
  }

  return (
    <div
      ref={frameRef}
      className="relative aspect-[4/3] w-full cursor-ew-resize overflow-hidden rounded-[28px] bg-zinc-900 select-none"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        moveTo(event.clientX)
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          moveTo(event.clientX)
        }
      }}
    >
      <img
        src={afterSrc}
        alt="Enhanced image"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
        onLoad={(event) => {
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

      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        Before
      </span>
      <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
        After
      </span>

      <div
        className="pointer-events-none absolute inset-y-0"
        style={{ left: `${position}%` }}
      >
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-white" />
        <div className="absolute top-1/2 -ml-4 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-xs font-bold text-black shadow-lg">
          ↔
        </div>
      </div>
    </div>
  )
}

export default CompareSlider
