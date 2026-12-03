import type { ReactNode } from 'react';
import { ErrorBoundary } from '@/components/layout/ErrorBoundary';

interface SectionContainerProps {
  id: string;
  visible?: boolean;
  sectionName: string;
  children: ReactNode;
  className?: string;
}

export function SectionContainer({
  id,
  visible = true,
  sectionName,
  children,
  className = '',
}: SectionContainerProps) {
  if (!visible) {
    return null;
  }

  return (
    <ErrorBoundary sectionName={sectionName}>
      <section id={id} className={className}>
        {children}
      </section>
    </ErrorBoundary>
  );
}
