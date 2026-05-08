/**
 * Convert a 3-attempt run into a stochastic-aware score band.
 *   3/3 passes  → green   (eligible for leaderboard)
 *   1-2 passes  → yellow  ("lucky" — does not qualify)
 *   0 passes    → red
 */
export function bandFromRuns(runs) {
  const passes = runs.filter((r) => r.pass).length;
  if (passes === 3) return { band: 'green', passes, total: runs.length };
  if (passes >= 1) return { band: 'yellow', passes, total: runs.length };
  return { band: 'red', passes, total: runs.length };
}

export function isHoleInOne(charCount) {
  return charCount <= 1;
}

/**
 * Build the Wordle-style share text. Example output:
 *   ⛳ Prompt Golf · Hole #1
 *   14 chars · -4 vs par
 *   🟩🟩🟩  Hole-in-one streak: 2
 *   promptgolf.app
 */
export function buildShareText({ challenge, charCount, runs }) {
  const { band, passes, total } = bandFromRuns(runs);
  const grid = Array.from({ length: total })
    .map((_, i) => (i < passes ? '🟩' : '⬜'))
    .join('');
  const diff = charCount - challenge.par;
  const diffLabel = diff === 0 ? 'E' : diff > 0 ? `+${diff}` : `${diff}`;
  const flag = band === 'green' ? '⛳' : band === 'yellow' ? '🟡' : '❌';

  return [
    `${flag} Prompt Golf · Hole #${challenge.holeNumber}`,
    `${charCount} chars · ${diffLabel} vs par (${challenge.par})`,
    `${grid}  ${labelForBand(band)}`,
    'promptgolf.app',
  ].join('\n');
}

function labelForBand(band) {
  if (band === 'green') return 'Solid drive.';
  if (band === 'yellow') return 'Lucky bounce.';
  return 'In the bunker.';
}
