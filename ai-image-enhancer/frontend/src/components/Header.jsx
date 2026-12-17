function Header({ activeSection = 'enhance', onSectionChange }) {
  const go = (section) => {
    onSectionChange?.(section)
  }

  const linkClass = (section) =>
    `hover:text-white ${activeSection === section || (section === 'image' && activeSection === 'enhance') ? 'text-white' : ''}`

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/95 backdrop-blur">
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('enhance')}
          className="flex items-center gap-2.5 bg-transparent p-0"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[11px] font-bold text-black">
            P
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            PremTools
          </span>
        </button>

        <nav className="flex items-center gap-4 text-sm text-zinc-400 sm:gap-6">
          <button type="button" onClick={() => go('enhance')} className={linkClass('enhance')}>
            Enhance
          </button>
          <button
            type="button"
            onClick={() => go('image')}
            className={`hidden sm:inline ${linkClass('image')}`}
          >
            Image
          </button>
          <button
            type="button"
            onClick={() => go('pdf')}
            className={`hidden sm:inline ${linkClass('pdf')}`}
          >
            PDF
          </button>
          <button
            type="button"
            onClick={() => go('video')}
            className={`hidden md:inline ${linkClass('video')}`}
          >
            Video
          </button>
          <button
            type="button"
            onClick={() => go('enhance')}
            className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-black hover:bg-zinc-200"
          >
            Upload image
          </button>
        </nav>
      </div>
    </header>
  )
}

export default Header
