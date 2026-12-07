const STEPS = [
  {
    title: 'Pick a section',
    text: 'Use Image Tools for photos or PDF Tools for documents.',
  },
  {
    title: 'Choose a tool',
    text: 'Select enhancer, converter, compressor, merger, splitter, and more.',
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
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">How it works</h2>
        <p className="mt-2 text-slate-600">
          Two tool suites, one simple workflow.
        </p>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
              {index + 1}
            </span>
            <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HowItWorks
