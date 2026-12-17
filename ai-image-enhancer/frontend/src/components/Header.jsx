function Header() {
  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5 no-underline">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[11px] font-bold text-black">
            P
          </span>
          <span className="text-sm font-semibold tracking-tight text-white">
            PremTools
          </span>
        </a>

        <nav className="flex items-center gap-4 text-sm text-zinc-400 sm:gap-6">
          <a href="#enhance" className="text-white hover:text-white">
            Enhance
          </a>
          <a href="#image-tools" className="hidden hover:text-white sm:inline">
            Image
          </a>
          <a href="#pdf-tools" className="hidden hover:text-white sm:inline">
            PDF
          </a>
          <a href="#video-tools" className="hidden hover:text-white md:inline">
            Video
          </a>
          <a
            href="#enhance"
            className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-black hover:bg-zinc-200"
          >
            Upload image
          </a>
        </nav>
      </div>
    </header>
  )
}

export default Header
