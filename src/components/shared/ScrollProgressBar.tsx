import { motion, useReducedMotion, useScroll } from 'motion/react';

/**
 * Quiet top scroll-progress hairline using GPU-accelerated scaleX transform.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="fixed top-0 right-0 left-0 z-[60] h-[1.5px] origin-left bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-secondary)] to-[var(--accent-pulse)]"
    />
  );
}
