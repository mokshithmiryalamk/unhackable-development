import { createContext } from 'react';

export type PortalTheme = 'dark' | 'light';

export interface ThemeContextValue {
  theme: PortalTheme;
  toggleTheme: () => void;
  setTheme: (next: PortalTheme) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
