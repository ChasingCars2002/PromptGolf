import { useEffect, useRef } from 'react';

export default function PromptInput({ value, onChange, disabled }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 320)}px`;
  }, [value]);

  return (
    <div className="input-shell">
      <div className="flex items-center gap-2 border-b border-graphite/60 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-muted">
        <span className="text-fairway">●</span>
        <span>prompt.txt</span>
        <span className="ml-auto">esc · clear</span>
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        placeholder="> type your prompt…"
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        onKeyDown={(e) => {
          if (e.key === 'Escape') onChange('');
        }}
        className="block w-full resize-none bg-transparent px-4 py-3 font-mono text-base leading-relaxed text-bone placeholder:text-muted/60 focus:outline-none disabled:opacity-60"
        rows={3}
      />
    </div>
  );
}
