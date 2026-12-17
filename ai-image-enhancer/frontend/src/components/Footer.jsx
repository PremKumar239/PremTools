function Footer() {
  return (
    <footer id="contact" className="mt-16 scroll-mt-24 border-t border-white/10 pt-8 pb-4">
      <div className="flex flex-col items-center gap-4 text-center">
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
      </div>
    </footer>
  )
}

export default Footer
