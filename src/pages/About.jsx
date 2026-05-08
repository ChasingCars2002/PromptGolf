export default function About() {
  return (
    <div className="space-y-5 pt-6">
      <section className="terminal-card p-5">
        <h1 className="font-mono text-2xl">How to play</h1>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-bone/90">
          <li>Read today's <span className="text-fairway">Target Output</span>.</li>
          <li>Write the shortest prompt you can that gets the model to produce it.</li>
          <li>Hit <span className="text-fairway">Run Simulation</span> — your prompt runs 3 times.</li>
          <li>
            <span className="text-fairway">Green</span> (3/3) qualifies for the leaderboard.{' '}
            <span className="text-sun">Yellow</span> (1–2/3) is just a lucky bounce.{' '}
            <span className="text-flag">Red</span> (0/3) is in the bunker.
          </li>
          <li>Share your score grid with friends.</li>
        </ol>
      </section>

      <section className="terminal-card p-5 text-sm text-muted leading-relaxed">
        <h2 className="mb-2 font-mono text-bone">The stochastic problem</h2>
        <p>
          LLMs are unpredictable. A 14-char prompt that hits the target once can miss
          twice in a row. Prompt Golf runs every attempt three times so leaderboard
          scores reflect <span className="text-fairway">consistency</span>, not luck.
        </p>
      </section>
    </div>
  );
}
