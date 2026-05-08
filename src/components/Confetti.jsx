import { motion } from 'framer-motion';

/**
 * Cheap, dependency-free celebration overlay used for hole-in-one and
 * green-band runs. Renders a burst of golf-flag emojis that fade out.
 */
export default function Confetti({ show }) {
  if (!show) return null;
  const pieces = Array.from({ length: 18 });
  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.2;
        const dur = 1.6 + Math.random() * 0.8;
        const rot = (Math.random() - 0.5) * 720;
        const symbol = ['⛳', '🟩', '✨', '🏌️'][i % 4];
        return (
          <motion.span
            key={i}
            initial={{ y: -40, x: `${left}vw`, opacity: 0, rotate: 0 }}
            animate={{ y: '110vh', opacity: [0, 1, 1, 0], rotate: rot }}
            transition={{ duration: dur, delay, ease: 'easeIn' }}
            className="absolute text-2xl"
          >
            {symbol}
          </motion.span>
        );
      })}
    </div>
  );
}
