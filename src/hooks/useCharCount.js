import { useMemo } from 'react';

/**
 * High-priority hook: derive character-count metrics for a prompt.
 *
 * Counts grapheme clusters (so emoji + combined chars count as 1) when the
 * runtime supports `Intl.Segmenter`, falling back to UTF-16 code-unit length.
 *
 * Returns the count, a vs-par delta, and a "score band" used by the UI to
 * tint the counter (under-par green, near-par yellow, over-par red).
 */
export function useCharCount(prompt, par) {
  return useMemo(() => {
    const text = prompt ?? '';
    const count = countGraphemes(text);

    const overPar = count - par;
    let band = 'under';
    if (overPar > 0) band = 'over';
    else if (overPar > -Math.max(3, Math.round(par * 0.15))) band = 'near';

    return {
      count,
      par,
      overPar,
      band,
      label: formatRelative(overPar),
    };
  }, [prompt, par]);
}

function countGraphemes(text) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    let n = 0;
    // eslint-disable-next-line no-unused-vars
    for (const _ of seg.segment(text)) n += 1;
    return n;
  }
  return [...text].length;
}

function formatRelative(diff) {
  if (diff === 0) return 'Even';
  if (diff < 0) return `${diff}`; // already negative
  return `+${diff}`;
}
