import { motion, useReducedMotion } from 'motion/react';

interface SplitHeadlineProps {
  id?: string;
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'p';
}

/**
 * React Bits Split-Text inspired reveal using transform and opacity only.
 * Ensures immediate readability and zero delay for reduced-motion users.
 */
export function SplitHeadline({
  id,
  text,
  className = '',
  as = 'h1',
}: SplitHeadlineProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (prefersReducedMotion) {
    return <Tag id={id} className={className}>{text}</Tag>;
  }

  return (
    <Tag id={id} className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            initial={{ opacity: 0, y: '35%' }}
            animate={{ opacity: 1, y: '0%' }}
            transition={{
              duration: 0.48,
              delay: index * 0.06,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
          {index < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
