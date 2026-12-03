import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { analyticsService } from '@/services/analyticsService';

/**
 * Handles cross-route hash anchor scrolling (e.g. navigating from /schedule to /#about),
 * browser back/forward scroll restoration, and privacy-conscious page view recording.
 */
export function HashScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    analyticsService.recordPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const targetId = hash.replace(/^#/, '');
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let attempts = 0;
    let timerId = 0;

    const tryScroll = () => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
        return;
      }

      attempts += 1;
      if (attempts < 20) {
        timerId = window.setTimeout(tryScroll, 75);
      }
    };

    tryScroll();

    return () => {
      window.clearTimeout(timerId);
    };
  }, [pathname, hash]);

  return null;
}
