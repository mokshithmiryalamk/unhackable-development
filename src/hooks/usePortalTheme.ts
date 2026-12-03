import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from '@/contexts/themeStore';

export function usePortalTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('usePortalTheme must be used within a ThemeProvider');
  }
  return ctx;
}
