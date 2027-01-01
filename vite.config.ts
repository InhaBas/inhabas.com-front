import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // '@/' 별칭은 tsconfig.json의 paths 한 곳에서 정한다
    tsconfigPaths: true,
  },
  optimizeDeps: {
    include: [
      '@toast-ui/react-editor',
      '@toast-ui/editor',
      '@toast-ui/editor-plugin-code-syntax-highlight',
      '@toast-ui/editor-plugin-color-syntax',
    ],
  },
  css: {
    lightningcss: {
      errorRecovery: true,
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'build',
  },
});
