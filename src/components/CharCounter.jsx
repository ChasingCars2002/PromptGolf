import { motion, AnimatePresence } from 'framer-motion';

const bandStyles = {
  under: 'text-fairway border-fairway/40',
  near: 'text-sun border-sun/40',
  over: 'text-flag border-flag/40',
};

export default function CharCounter({ count, par, overPar, band, label }) {
  return (
    <div className="flex items-baseline gap-3">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={count}
          initial={{ y: 6, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -6, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={`font-mono text-3xl font-semibold tabular-nums ${bandStyles[band]?.split(' ')[0] ?? 'text-bone'}`}
        >
          {count}
        </motion.span>
      </AnimatePresence>
      <span className="text-muted text-sm">chars</span>
      <span
        className={`ml-auto rounded border px-2 py-0.5 text-xs font-mono ${bandStyles[band] ?? 'text-muted border-graphite'}`}
        title={`Par ${par}`}
      >
        {label} vs par
      </span>
    </div>
  );
}
