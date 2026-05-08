import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import HoleHeader from '../components/HoleHeader.jsx';
import PromptInput from '../components/PromptInput.jsx';
import CharCounter from '../components/CharCounter.jsx';
import RunResults from '../components/RunResults.jsx';
import ShareCard from '../components/ShareCard.jsx';
import Confetti from '../components/Confetti.jsx';
import { useCharCount } from '../hooks/useCharCount.js';
import { getTodaysChallenge } from '../data/mockChallenge.js';
import { mockRunPrompt } from '../lib/mockSimulator.js';
import { supabaseEnabled, verifyPromptViaEdge } from '../lib/supabase.js';
import { bandFromRuns } from '../lib/scoring.js';

export default function DailyHole() {
  const challenge = useMemo(() => getTodaysChallenge(), []);
  const [prompt, setPrompt] = useState('');
  const [running, setRunning] = useState(false);
  const [runs, setRuns] = useState(null);
  const [error, setError] = useState(null);

  const counter = useCharCount(prompt, challenge.par);
  const summary = runs ? bandFromRuns(runs) : null;
  const showConfetti = summary?.band === 'green';

  // Persist draft per-day so a refresh doesn't lose progress.
  const draftKey = `pg:draft:${challenge.id}`;
  useEffect(() => {
    const saved = localStorage.getItem(draftKey);
    if (saved) setPrompt(saved);
  }, [draftKey]);
  useEffect(() => {
    localStorage.setItem(draftKey, prompt);
  }, [draftKey, prompt]);

  async function runSimulation() {
    if (!prompt.trim() || running) return;
    setRunning(true);
    setError(null);
    setRuns(null);
    try {
      let result = null;
      if (supabaseEnabled) {
        try {
          result = await verifyPromptViaEdge({
            prompt,
            challengeId: challenge.id,
            runs: 3,
          });
        } catch (e) {
          console.warn('Edge function failed, falling back to mock', e);
        }
      }
      if (!result) {
        result = await mockRunPrompt({ prompt, challenge, runs: 3 });
      }
      setRuns(result);
    } catch (e) {
      setError(e.message ?? 'Simulation failed.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-5 pt-6">
      <Confetti show={showConfetti} />

      <HoleHeader challenge={challenge} />

      <section className="terminal-card p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.2em] text-muted">Simulator</h2>
          {!supabaseEnabled && (
            <span className="pill border-sun/40 text-sun">mock mode</span>
          )}
        </div>

        <PromptInput value={prompt} onChange={setPrompt} disabled={running} />

        <div className="mt-3">
          <CharCounter {...counter} />
        </div>

        <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            Runs your prompt <span className="text-bone">3×</span> to confirm consistency.
            Only 3/3 passes count toward the leaderboard.
          </p>
          <motion.button
            whileTap={{ scale: 0.97 }}
            disabled={!prompt.trim() || running}
            onClick={runSimulation}
            className="btn-primary"
          >
            {running ? (
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-fairway animate-cursor" />
                Simulating…
              </span>
            ) : (
              'Run Simulation'
            )}
          </motion.button>
        </div>

        {error && (
          <p className="mt-3 rounded border border-flag/40 bg-flag/10 px-3 py-2 text-xs text-flag">
            {error}
          </p>
        )}
      </section>

      {runs && <RunResults runs={runs} target={challenge.targetOutput} />}
      {runs && (
        <ShareCard challenge={challenge} charCount={counter.count} runs={runs} />
      )}
    </div>
  );
}
