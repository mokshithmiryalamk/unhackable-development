export type DataSourceMode = 'local' | 'firebase';

const rawMode = import.meta.env.VITE_DATA_SOURCE_MODE;
const rawPublicUrl = import.meta.env.VITE_PUBLIC_SITE_URL;

export const appEnv = {
  dataSourceMode: (rawMode === 'firebase' ? 'firebase' : 'local') as DataSourceMode,
  /**
   * Optional canonical public URL used for sharing.
   * Prevents sharing localhost as an official public event URL.
   */
  publicSiteUrl:
    typeof rawPublicUrl === 'string' && rawPublicUrl.trim().length > 0
      ? rawPublicUrl.trim().replace(/\/+$/, '')
      : null,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
} as const;
