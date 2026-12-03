import { motion, useReducedMotion, useScroll } from 'motion/react';

/**
 * Subtle top scroll progress bar using GPU-accelerated scaleX transform.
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
      className="fixed top-0 right-0 left-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#0878F9] via-[#00C8F5] to-[#DCEEFF]"
    />
  );
}
