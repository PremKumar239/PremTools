function Footer() {
  return (
    <footer id="contact" className="scroll-mt-24 border-t border-white/10 bg-[#0a0a0a]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 text-center sm:px-6 lg:px-8">
        <div>
          <p className="text-sm text-zinc-500">Powered by</p>
          <p className="mt-1 text-base font-semibold text-white">Prem Kumar</p>
        </div>

        <div className="text-sm text-zinc-400">
          <p className="font-medium text-zinc-200">Contact</p>
          <a
            href="mailto:premkumarr238@gmail.com"
            className="mt-1 block hover:text-white"
          >
            premkumarr238@gmail.com
          </a>
          <a
            href="mailto:prem@devitytechnologies.com"
            className="mt-1 block hover:text-white"
          >
            prem@devitytechnologies.com
          </a>
        </div>

        <div className="flex flex-wrap justify-center gap-4 border-t border-white/10 pt-4 text-sm text-zinc-500">
          <a href="#enhance" className="hover:text-white">
            Enhance
          </a>
          <a href="#image-tools" className="hover:text-white">
            Image Tools
          </a>
          <a href="#pdf-tools" className="hover:text-white">
            PDF Tools
          </a>
          <a href="#video-tools" className="hover:text-white">
            Video Tools
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
