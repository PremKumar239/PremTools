function Icon({ name }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    className: 'h-5 w-5',
    'aria-hidden': true,
  }

  switch (name) {
    case 'enhance':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.2 3.6L17 8l-3.8 1.4L12 13l-1.2-3.6L7 8l3.8-1.4L12 3z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16z" />
        </svg>
      )
    case 'ratio':
      return (
        <svg {...common}>
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <path strokeLinecap="round" d="M9 6v12M15 6v12" />
        </svg>
      )
    case 'convert-format':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h7l3 3v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
          <path strokeLinecap="round" d="M14 7v3h3" />
        </svg>
      )
    case 'background-remover':
      return (
        <svg {...common}>
          <circle cx="12" cy="9" r="3.5" />
          <path strokeLinecap="round" d="M5 20c1.8-3 4.2-4.5 7-4.5S16.2 17 18 20" />
        </svg>
      )
    case 'image-compressor':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8v4H8zM6 8h12v12H6z" />
          <path strokeLinecap="round" d="M9 14h6" />
        </svg>
      )
    case 'watermark-remover':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 18l6-6 3 3 7-7" />
          <path strokeLinecap="round" d="M15 8h4v4" />
        </svg>
      )
    case 'pdf-to-word':
    case 'word-to-pdf':
    case 'pdf-to-jpg':
    case 'jpg-to-pdf':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l4 4v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path strokeLinecap="round" d="M14 3v4h4M9 13h6M9 17h4" />
        </svg>
      )
    case 'pdf-compressor':
    case 'video-compressor':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12H4l4-4m0 8L4 12m12 0h4l-4-4m0 8 4-4" />
        </svg>
      )
    case 'pdf-merger':
    case 'video-merger':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h8M8 12h8M8 17h8" />
          <path strokeLinecap="round" d="M5 5v14M19 5v14" />
        </svg>
      )
    case 'pdf-splitter':
    case 'video-trimmer':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v14M16 5v14M5 9h6M13 15h6" />
        </svg>
      )
    case 'pdf-rotator':
    case 'video-rotator':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
        </svg>
      )
    case 'pdf-lock':
      return (
        <svg {...common}>
          <rect x="6" y="11" width="12" height="9" rx="2" />
          <path strokeLinecap="round" d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      )
    case 'pdf-deleter':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 7h14M10 7V5h4v2m-6 3v8m4-8v8M7 7l1 12h8l1-12" />
        </svg>
      )
    case 'video-to-gif':
    case 'gif-to-mp4':
    case 'video-format':
      return (
        <svg {...common}>
          <rect x="3" y="6" width="14" height="12" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 10l4-2v8l-4-2" />
        </svg>
      )
    case 'video-to-mp3':
    case 'audio-extractor':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18V6l10-2v12" />
          <circle cx="7" cy="18" r="2" />
          <circle cx="17" cy="16" r="2" />
        </svg>
      )
    case 'video-speed':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <path strokeLinecap="round" d="M12 12l4-2" />
        </svg>
      )
    case 'video-resizer':
    case 'video-cropper':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v13h13M4 7h13v13" />
        </svg>
      )
    case 'video-thumbnail':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 15l5-4 4 3 3-2 6 4" />
        </svg>
      )
    case 'video-mute':
      return (
        <svg {...common}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5L6 9H3v6h3l5 4V5zM16 9l5 5M21 9l-5 5" />
        </svg>
      )
    case 'video-subtitles':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path strokeLinecap="round" d="M7 15h10M7 11h4M13 11h4" />
        </svg>
      )
    default:
      return (
        <svg {...common}>
          <rect x="5" y="5" width="14" height="14" rx="3" />
        </svg>
      )
  }
}

function ToolsSidebar({ tools, activeTool, onSelect }) {
  return (
    <aside className="sticky top-[57px] z-30 flex h-[calc(100svh-57px)] w-[88px] shrink-0 flex-col border-r border-white/10 bg-[#0a0a0a]">
      <div className="flex-1 overflow-y-auto py-3 [scrollbar-width:thin]">
        <nav className="flex flex-col items-center gap-1 px-2">
          {tools.map((tool) => {
            const selected = tool.id === activeTool
            return (
              <button
                key={tool.id}
                type="button"
                title={tool.title}
                onClick={() => onSelect(tool.id)}
                className="group flex w-full flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl transition ${
                    selected
                      ? 'bg-white/15 text-white'
                      : 'text-zinc-400 group-hover:bg-white/5 group-hover:text-white'
                  }`}
                >
                  <Icon name={tool.id} />
                </span>
                <span
                  className={`max-w-[72px] text-[10px] leading-tight font-medium ${
                    selected ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'
                  }`}
                >
                  {tool.label || tool.title}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}

export default ToolsSidebar
