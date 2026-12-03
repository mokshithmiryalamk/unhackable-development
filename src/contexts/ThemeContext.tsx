import {
  useCallback,
  useEffect,
  useMemo,
  useState,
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

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleLowDataMode = useCallback(() => {
    setLowDataMode((prev) => !prev);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, lowDataMode, toggleTheme, setTheme, toggleLowDataMode }),
    [theme, lowDataMode, toggleTheme, setTheme, toggleLowDataMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
