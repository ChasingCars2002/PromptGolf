import { useEffect, useState } from 'react';
import { getTodaysChallenge } from '../data/mockChallenge.js';
import { supabase, supabaseEnabled } from '../lib/supabase.js';

const mockRows = [
  { rank: 1, handle: 'birdie_brain', chars: 9,  band: 'green' },
  { rank: 2, handle: 'token_eagle',  chars: 11, band: 'green' },
  { rank: 3, handle: 'fairway_fox',  chars: 12, band: 'green' },
  { rank: 4, handle: 'caddyshack',   chars: 14, band: 'green' },
  { rank: 5, handle: 'mulligan',     chars: 16, band: 'yellow' },
  { rank: 6, handle: 'sandtrap',     chars: 19, band: 'yellow' },
  { rank: 7, handle: 'bogey_bot',    chars: 24, band: 'red' },
];

const bandColor = {
  green: 'text-fairway',
  yellow: 'text-sun',
  red: 'text-flag',
};

export default function Leaderboard() {
  const challenge = getTodaysChallenge();
  const [rows, setRows] = useState(mockRows);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabaseEnabled) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const { data, error } = await supabase
        .from('leaderboard_daily')
        .select('rank, handle, chars, band')
        .eq('challenge_id', challenge.id)
        .order('chars', { ascending: true })
        .limit(50);
      if (!cancelled) {
        if (!error && data?.length) setRows(data);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [challenge.id]);

  return (
    <div className="space-y-5 pt-6">
      <section className="terminal-card p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <h1 className="font-mono text-2xl">Daily Leaderboard</h1>
          <span className="pill">Hole #{challenge.holeNumber}</span>
        </div>
        <p className="mt-1 text-sm text-muted">
          Ranked by character count (asc). Only Green (3/3) runs qualify.
        </p>
      </section>

      <section className="terminal-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="border-b border-graphite/60 text-[10px] uppercase tracking-[0.2em] text-muted">
            <tr>
              <th className="px-4 py-2 text-left">#</th>
              <th className="px-4 py-2 text-left">Player</th>
              <th className="px-4 py-2 text-right">Chars</th>
              <th className="px-4 py-2 text-right">Run</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.rank} className="border-b border-graphite/40 last:border-0">
                <td className="px-4 py-2 font-mono text-muted">{r.rank}</td>
                <td className="px-4 py-2 font-mono text-bone">@{r.handle}</td>
                <td className="px-4 py-2 text-right font-mono tabular-nums">{r.chars}</td>
                <td className={`px-4 py-2 text-right font-mono ${bandColor[r.band]}`}>
                  {r.band === 'green' ? '🟩 3/3' : r.band === 'yellow' ? '🟨 lucky' : '🟥 0/3'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && (
          <div className="border-t border-graphite/60 px-4 py-2 text-xs text-muted">
            Loading live rankings…
          </div>
        )}
        {!supabaseEnabled && (
          <div className="border-t border-graphite/60 px-4 py-2 text-xs text-muted">
            Showing mock data — connect Supabase to see live scores.
          </div>
        )}
      </section>
    </div>
  );
}
