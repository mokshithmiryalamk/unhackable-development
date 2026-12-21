import { createContext, type MouseEvent } from 'react';

export type PortalTheme = 'dark' | 'light';

export interface ThemeContextValue {
  theme: PortalTheme;
  lowDataMode: boolean;
  toggleTheme: (event?: MouseEvent<HTMLElement>) => void;
  setTheme: (next: PortalTheme) => void;
  toggleLowDataMode: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
