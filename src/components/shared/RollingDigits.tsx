import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

interface RollingDigitsProps {
  value: string;
  className?: string;
}

/**
 * Odometer-style rolling digit display: each changing digit slides smoothly
 * vertically into place with spring physics instead of snapping flatly.
 */
export function RollingDigits({ value, className = '' }: RollingDigitsProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{value}</span>;
  }

  return (
    <span className={`inline-flex overflow-hidden leading-none ${className}`}>
      {value.split('').map((digit, index) => (
        <span
          key={index}
          className="relative inline-block h-[1.1em] w-[0.65em] overflow-hidden text-center"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={`${index}-${digit}`}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.6 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              {digit}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
