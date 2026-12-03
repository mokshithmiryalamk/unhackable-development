export type DataSourceMode = 'local' | 'firebase';

const rawMode = import.meta.env.VITE_DATA_SOURCE_MODE;

export const appEnv = {
  dataSourceMode: (rawMode === 'firebase' ? 'firebase' : 'local') as DataSourceMode,
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
} as const;
