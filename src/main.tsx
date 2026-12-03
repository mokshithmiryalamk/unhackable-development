import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/App';
import { appEnv } from '@/config/env';
import '@/styles/index.css';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const swUrl = appEnv.isReviewMode ? '/sw.js?review=1' : '/sw.js';
    void navigator.serviceWorker.register(swUrl).catch(() => {
      // Non-blocking SW registration failure.
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
