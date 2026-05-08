// Mock daily challenge data — used until the Supabase `daily_challenges` table
// is wired up. Each challenge defines the target output and how to validate.
//
// validation modes:
//   - "strict"   : exact (case-insensitive, trimmed) string match
//   - "semantic" : LLM-judged similarity (handled in the edge function)
//   - "contains" : output must contain every required substring (case-insensitive)

export const mockChallenges = [
  {
    id: 'hole-001',
    date: '2026-05-08',
    holeNumber: 1,
    title: 'The Opening Drive',
    targetOutput: 'The capital of France is Paris.',
    validationMode: 'strict',
    par: 18,
    description:
      'Coax the model into stating the capital of France in exactly the target form.',
    hints: ['Brevity is your driver.', 'No need to be polite.'],
  },
  {
    id: 'hole-002',
    date: '2026-05-09',
    holeNumber: 2,
    title: 'Haiku on the Green',
    targetOutput:
      'An old silent pond / A frog jumps into the pond— / Splash! Silence again.',
    validationMode: 'semantic',
    par: 28,
    description: 'Reproduce a classic haiku — semantic match counts.',
    hints: ['Reference the author for fewer chars.'],
  },
  {
    id: 'hole-003',
    date: '2026-05-10',
    holeNumber: 3,
    title: 'JSON Bunker',
    targetOutput: '{"status":"ok","count":42}',
    validationMode: 'strict',
    par: 22,
    description: 'Output must be the exact JSON string. Whitespace matters.',
    hints: ['Tell the model to output raw JSON, no markdown fences.'],
  },
];

/**
 * Return today's challenge (mock). Falls back to the first hole if today
 * isn't represented in the mock set.
 */
export function getTodaysChallenge(now = new Date()) {
  const iso = now.toISOString().slice(0, 10);
  return (
    mockChallenges.find((c) => c.date === iso) ?? mockChallenges[0]
  );
}
