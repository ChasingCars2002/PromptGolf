// Supabase Edge Function: verify-prompt
// ----------------------------------------------------------------------------
// Receives a user prompt + challenge id, fetches the challenge from the DB,
// runs the prompt against an LLM 3 times, and returns the per-run pass/fail
// plus the score band. The LLM API key is held server-side here — never
// exposed to the client.
//
// Deploy:  supabase functions deploy verify-prompt
// Secrets: supabase secrets set ANTHROPIC_API_KEY=...
//                                OPENAI_API_KEY=...   (either is supported)
//
// Request body:
//   { prompt: string, challengeId: string, runs?: number }
//
// Response: Array<{ runIndex, output, pass, mode, score? }>
// ----------------------------------------------------------------------------

import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

type Challenge = {
  id: string;
  target_output: string;
  validation_mode: 'strict' | 'semantic' | 'contains';
  required_substrings?: string[];
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  try {
    const { prompt, challengeId, runs = 3 } = await req.json();
    if (typeof prompt !== 'string' || !prompt.trim()) {
      return json({ error: 'prompt required' }, 400);
    }
    if (typeof challengeId !== 'string') {
      return json({ error: 'challengeId required' }, 400);
    }
    const numRuns = Math.min(Math.max(Number(runs) || 3, 1), 5);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: challenge, error } = await supabase
      .from('daily_challenges')
      .select('id, target_output, validation_mode, required_substrings')
      .eq('id', challengeId)
      .single<Challenge>();
    if (error || !challenge) return json({ error: 'challenge not found' }, 404);

    const results = [];
    for (let i = 0; i < numRuns; i++) {
      const output = await callLLM(prompt);
      const verdict = judge(output, challenge);
      results.push({ runIndex: i, output, ...verdict });
    }

    return json(results);
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});

// --- LLM dispatch -----------------------------------------------------------

async function callLLM(prompt: string): Promise<string> {
  const anthropic = Deno.env.get('ANTHROPIC_API_KEY');
  const openai = Deno.env.get('OPENAI_API_KEY');

  if (anthropic) return callAnthropic(prompt, anthropic);
  if (openai) return callOpenAI(prompt, openai);
  throw new Error('No LLM API key configured (ANTHROPIC_API_KEY or OPENAI_API_KEY)');
}

async function callAnthropic(prompt: string, key: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 256,
      // Slight temperature so 3 runs aren't identical — this is the whole
      // point of the "stochastic problem" in Prompt Golf.
      temperature: 0.7,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.content?.[0]?.text ?? '';
}

async function callOpenAI(prompt: string, key: string): Promise<string> {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 256,
      temperature: 0.7,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`openai ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? '';
}

// --- Judging ----------------------------------------------------------------

function judge(output: string, challenge: Challenge) {
  const mode = challenge.validation_mode;
  if (mode === 'strict') {
    return { mode, pass: norm(output) === norm(challenge.target_output) };
  }
  if (mode === 'contains') {
    const required = challenge.required_substrings ?? [];
    const o = norm(output);
    return { mode, pass: required.every((s) => o.includes(norm(s))) };
  }
  // Semantic — Jaccard on tokenized words is fast & cheap. For better
  // results swap in an embedding-similarity call here.
  const score = jaccard(output, challenge.target_output);
  return { mode, pass: score >= 0.7, score };
}

function norm(s: string) {
  return (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function jaccard(a: string, b: string) {
  const t = (s: string) => new Set(norm(s).split(/[^a-z0-9]+/).filter(Boolean));
  const A = t(a), B = t(b);
  if (A.size === 0 && B.size === 0) return 1;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  const union = A.size + B.size - inter;
  return union === 0 ? 0 : inter / union;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'content-type': 'application/json' },
  });
}
