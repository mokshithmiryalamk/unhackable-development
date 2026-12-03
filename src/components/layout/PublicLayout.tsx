import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { QuickAccessDock } from '@/components/shared/QuickAccessDock';
import { ScrollProgressBar } from '@/components/shared/ScrollProgressBar';

export function PublicLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex min-h-screen flex-col bg-[#020817] text-[#F7FAFF] antialiased">
      <ScrollProgressBar />
      <Navbar />
      <motion.main
        key={location.pathname}
        initial={prefersReducedMotion ? false : { opacity: 0.92, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="flex-1"
      >
        {children}
      </motion.main>
      <Footer />
      <QuickAccessDock />
    </div>
  );
}
