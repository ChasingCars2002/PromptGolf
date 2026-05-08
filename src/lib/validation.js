/**
 * Client-side fallbacks for prompt validation. The authoritative judge is the
 * Supabase edge function in `supabase/functions/verify-prompt/`; these helpers
 * keep the simulator usable in offline / mock mode.
 */

export function strictMatch(output, target) {
  return normalize(output) === normalize(target);
}

export function containsAll(output, requiredSubstrings) {
  const norm = normalize(output);
  return requiredSubstrings.every((s) => norm.includes(normalize(s)));
}

/**
 * Cheap semantic similarity proxy: token-level Jaccard over lowercased words.
 * Returns a score in [0, 1]. Used only when the edge function is unreachable.
 */
export function approximateSemanticSimilarity(output, target) {
  const a = new Set(tokenize(output));
  const b = new Set(tokenize(target));
  if (a.size === 0 && b.size === 0) return 1;
  let intersect = 0;
  for (const tok of a) if (b.has(tok)) intersect += 1;
  const union = a.size + b.size - intersect;
  return union === 0 ? 0 : intersect / union;
}

export function evaluateAttempt({ output, challenge }) {
  switch (challenge.validationMode) {
    case 'strict':
      return { pass: strictMatch(output, challenge.targetOutput), mode: 'strict' };
    case 'contains':
      return {
        pass: containsAll(output, challenge.requiredSubstrings ?? []),
        mode: 'contains',
      };
    case 'semantic':
    default: {
      const score = approximateSemanticSimilarity(output, challenge.targetOutput);
      return { pass: score >= 0.7, mode: 'semantic', score };
    }
  }
}

function normalize(s) {
  return (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function tokenize(s) {
  return normalize(s).split(/[^a-z0-9]+/).filter(Boolean);
}
