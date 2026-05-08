export default function HoleHeader({ challenge }) {
  return (
    <section className="terminal-card p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <span className="pill">
          <span className="text-fairway">⛳</span>
          Hole #{challenge.holeNumber}
        </span>
        <span className="pill">Par {challenge.par}</span>
      </div>
      <h1 className="mt-3 font-mono text-2xl text-bone">{challenge.title}</h1>
      <p className="mt-1 text-sm text-muted">{challenge.description}</p>

      <div className="mt-4 rounded border border-graphite bg-ink/60 p-3">
        <div className="mb-1 text-[10px] uppercase tracking-[0.2em] text-muted">
          Target Output · {challenge.validationMode}
        </div>
        <pre className="whitespace-pre-wrap break-words font-mono text-sm text-fairway/90">
          {challenge.targetOutput}
        </pre>
      </div>
    </section>
  );
}
