import { NavLink } from 'react-router-dom';

const navClass = ({ isActive }) =>
  `text-xs uppercase tracking-[0.2em] transition-colors ${
    isActive ? 'text-fairway' : 'text-muted hover:text-bone'
  }`;

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-graphite/60 bg-ink/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2">
          <span className="text-fairway text-xl leading-none">⛳</span>
          <span className="font-mono text-sm tracking-wider text-bone">
            prompt<span className="text-fairway">_</span>golf
          </span>
        </NavLink>
        <nav className="flex items-center gap-5">
          <NavLink to="/" end className={navClass}>
            Today
          </NavLink>
          <NavLink to="/leaderboard" className={navClass}>
            Leaderboard
          </NavLink>
          <NavLink to="/about" className={navClass}>
            About
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
