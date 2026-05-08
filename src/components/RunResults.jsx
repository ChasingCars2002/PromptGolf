import { motion } from 'framer-motion';
import { bandFromRuns } from '../lib/scoring.js';

const bandLabel = {
  green: { text: 'Green · 3/3', tone: 'text-fairway border-fairway/50 bg-fairway/10' },
  yellow: { text: 'Yellow · Lucky', tone: 'text-sun border-sun/50 bg-sun/10' },
  red: { text: 'Red · 0/3', tone: 'text-flag border-flag/50 bg-flag/10' },
};

export default function RunResults({ runs, target }) {
  if (!runs?.length) return null;
  const summary = bandFromRuns(runs);
  const meta = bandLabel[summary.band];

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="terminal-card p-4 sm:p-5"
    >
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-[0.2em] text-muted">
          Run Results · {summary.passes}/{summary.total} passed
        </h3>
        <span className={`pill border ${meta.tone}`}>{meta.text}</span>
      </header>

      <div className="space-y-2">
        {runs.map((r) => (
          <div
            key={r.runIndex}
            className={`rounded border px-3 py-2 font-mono text-xs leading-relaxed ${
              r.pass ? 'border-fairway/30 bg-fairway/5' : 'border-graphite bg-graphite/30'
            }`}
          >
            <div className="mb-1 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-muted">
              <span>Run {r.runIndex + 1}</span>
              <span className={r.pass ? 'text-fairway' : 'text-flag'}>
                {r.pass ? '✓ pass' : '✗ miss'}
              </span>
              {r.score != null && <span className="ml-auto">sim {r.score.toFixed(2)}</span>}
            </div>
            <pre className="whitespace-pre-wrap break-words text-bone/90">{r.output}</pre>
          </div>
        ))}
      </div>

      {target && (
        <div className="mt-4 border-t border-graphite/60 pt-3 text-xs">
          <span className="text-muted uppercase tracking-[0.2em]">Target · </span>
          <span className="font-mono text-bone">{target}</span>
        </div>
      )}
    </motion.section>
  );
}
