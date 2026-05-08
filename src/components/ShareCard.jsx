import { useState } from 'react';
import { motion } from 'framer-motion';
import { buildShareText } from '../lib/scoring.js';

export default function ShareCard({ challenge, charCount, runs }) {
  const [copied, setCopied] = useState(false);
  const text = buildShareText({ challenge, charCount, runs });

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore — fallback handled below
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: 0.05 }}
      className="terminal-card p-4 sm:p-5"
    >
      <header className="mb-3 flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-[0.2em] text-muted">Share Score</h3>
        <button onClick={copy} className="btn-primary text-xs">
          {copied ? 'Copied ✓' : 'Copy Score'}
        </button>
      </header>

      <pre className="whitespace-pre-wrap rounded border border-graphite bg-ink/60 px-3 py-3 font-mono text-xs leading-relaxed text-bone">
        {text}
      </pre>
    </motion.section>
  );
}
