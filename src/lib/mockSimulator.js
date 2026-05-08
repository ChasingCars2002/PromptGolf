import { evaluateAttempt } from './validation.js';

/**
 * Simulates an LLM responding to a prompt. Used when the Supabase edge
 * function isn't configured — produces deterministic-ish output that can
 * pass the challenge if the prompt is reasonable, with stochastic noise so
 * users see the 3-run "lucky vs solid" dynamic.
 */
export async function mockRunPrompt({ prompt, challenge, runs = 3 }) {
  await wait(450 + Math.random() * 350);

  const lower = prompt.toLowerCase();
  const targetLower = challenge.targetOutput.toLowerCase();

  // Heuristic: did the prompt clearly ask for the target?
  const targetTokens = targetLower.split(/[^a-z0-9]+/).filter((t) => t.length > 2);
  const overlap = targetTokens.filter((t) => lower.includes(t)).length;
  const baseProb = Math.min(0.95, 0.15 + (overlap / Math.max(1, targetTokens.length)) * 0.85);

  return Array.from({ length: runs }).map((_, i) => {
    const lucky = Math.random() < baseProb;
    const output = lucky ? challenge.targetOutput : driftOutput(challenge.targetOutput);
    const result = evaluateAttempt({ output, challenge });
    return {
      runIndex: i,
      output,
      ...result,
    };
  });
}

function driftOutput(target) {
  // Produce a plausible-looking near-miss.
  const variants = [
    `Sure! ${target}`,
    `${target} (approximately)`,
    target.replace(/\.$/, ''),
    target.split(' ').slice(0, -1).join(' '),
    `I think it might be: ${target.toLowerCase()}`,
  ];
  return variants[Math.floor(Math.random() * variants.length)];
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
