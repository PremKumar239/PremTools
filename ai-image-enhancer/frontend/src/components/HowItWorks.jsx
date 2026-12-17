const STEPS = [
  {
    title: 'Pick a section',
    text: 'Use Image Tools, PDF Tools, or Video Tools.',
  },
  {
    title: 'Choose a tool',
    text: 'Select enhancer, converter, compressor, merger, trimmer, and more.',
  },
  {
    title: 'Upload & run',
    text: 'Add your file, set options, then convert, crop, merge, or clean.',
  },
  {
    title: 'Download',
    text: 'Save the result instantly to your device.',
  },
]

function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24">
      <div className="mb-8 max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">How it works</h2>
        <p className="mt-2 text-zinc-400">
          Upload, enhance, and download.
        </p>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="rounded-3xl bg-[#161616] p-5"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-black">
              {index + 1}
            </span>
            <h3 className="mt-4 text-base font-semibold text-white">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HowItWorks
