const FEATURES = [
  {
    title: 'Image Tools suite',
    text: 'Enhance, crop ratios, convert formats, remove backgrounds, compress, and erase watermarks.',
  },
  {
    title: 'PDF Tools suite',
    text: 'PDF↔Word, compress, merge, split, PDF↔JPG, rotate, lock/unlock, and delete pages.',
  },
  {
    title: 'Video Tools suite',
    text: 'Compress, trim, merge, convert GIF/MP4, extract audio, rotate, resize, mute, and crop videos.',
  },
  {
    title: 'Local-first workflow',
    text: 'Image/PDF tools run locally. AI enhance, PDF lock, and video processing use your backend.',
  },
  {
    title: 'Download instantly',
    text: 'Every tool ends with a clear download so you can save results right away.',
  },
]

function Features() {
  return (
    <section id="features" className="scroll-mt-24">
      <div className="mb-8 max-w-2xl">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Features</h2>
        <p className="mt-2 text-slate-600">
          PremTools groups image and PDF utilities into two clear sections.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Features
