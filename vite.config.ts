import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function reviewHtmlMetaPlugin(isReview: boolean): Plugin {
  return {
    name: 'unhackable-review-noindex',
    transformIndexHtml(html) {
      if (!isReview) return html;
      return html.replace(
        '<head>',
        '<head>\n    <meta name="robots" content="noindex, nofollow" />',
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isReview = mode === 'review';

  return {
    plugins: [react(), tailwindcss(), reviewHtmlMetaPlugin(isReview)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    ...(isReview
      ? {
          define: {
            'import.meta.env.VITE_REVIEW_MODE': JSON.stringify('true'),
            'import.meta.env.VITE_DATA_SOURCE_MODE': JSON.stringify('local'),
            'import.meta.env.VITE_FIREBASE_API_KEY': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_AUTH_DOMAIN': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_PROJECT_ID': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_STORAGE_BUCKET': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_APP_ID': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_MEASUREMENT_ID': JSON.stringify(''),
            'import.meta.env.VITE_FIREBASE_VAPID_KEY': JSON.stringify(''),
            'import.meta.env.VITE_FIRESTORE_EMULATOR_HOST': JSON.stringify(''),
            'import.meta.env.VITE_AUTH_EMULATOR_URL': JSON.stringify(''),
            'import.meta.env.VITE_FUNCTIONS_EMULATOR_HOST': JSON.stringify(''),
          },
        }
      : {}),
    build: {
      outDir: isReview ? 'dist-review' : 'dist',
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/firebase')) {
              return 'firebase-vendor';
            }
            if (id.includes('node_modules/xlsx')) {
              return 'xlsx-vendor';
            }
            if (id.includes('node_modules/motion')) {
              return 'motion-vendor';
            }
            if (id.includes('node_modules/three')) {
              return 'three-vendor';
            }
            return undefined;
          },
        },
      },
    },
  };
});
