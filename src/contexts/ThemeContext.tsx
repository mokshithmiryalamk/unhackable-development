import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {
  ThemeContext,
  type PortalTheme,
  type ThemeContextValue,
} from '@/contexts/themeStore';

const THEME_STORAGE_KEY = 'unhackable_2027_theme';
const LOW_DATA_KEY = 'unhackable_2027_low_data';

function readInitialTheme(): PortalTheme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'dark';
}

function readInitialLowData(): boolean {
  try {
    return window.localStorage.getItem(LOW_DATA_KEY) === 'true';
  } catch {
    return false;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<PortalTheme>(readInitialTheme);
  const [lowDataMode, setLowDataMode] = useState<boolean>(readInitialLowData);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    root.classList.toggle('low-data', lowDataMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      window.localStorage.setItem(LOW_DATA_KEY, String(lowDataMode));
    } catch {
      // Ignore storage access errors.
    }
  }, [theme, lowDataMode]);

  const setTheme = useCallback((next: PortalTheme) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(
    (event?: MouseEvent<HTMLElement>) => {
      const nextTheme: PortalTheme = theme === 'dark' ? 'light' : 'dark';
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (prefersReduced || typeof doc.startViewTransition !== 'function') {
        setThemeState(nextTheme);
        return;
      }

      const x = event?.clientX ?? window.innerWidth * 0.85;
      const y = event?.clientY ?? 36;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = doc.startViewTransition(() => {
        const root = document.documentElement;
        root.dataset.theme = nextTheme;
        root.classList.toggle('dark', nextTheme === 'dark');
        root.classList.toggle('light', nextTheme === 'light');
        setThemeState(nextTheme);
      });

      void transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 520,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      });
    },
    [theme],
  );

  const toggleLowDataMode = useCallback(() => {
    setLowDataMode((prev) => !prev);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, lowDataMode, toggleTheme, setTheme, toggleLowDataMode }),
    [theme, lowDataMode, toggleTheme, setTheme, toggleLowDataMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
