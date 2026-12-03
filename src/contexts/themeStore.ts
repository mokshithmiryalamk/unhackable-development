import { createContext } from 'react';

export type PortalTheme = 'dark' | 'light';

export interface ThemeContextValue {
  theme: PortalTheme;
  lowDataMode: boolean;
  toggleTheme: () => void;
  setTheme: (next: PortalTheme) => void;
  toggleLowDataMode: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
