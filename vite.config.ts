import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';

// base './' keeps asset paths relative, so the build works from any folder or static host.
// Three pages: the site, the documentation (docs/) and the community (community/).
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        docs: resolve(__dirname, 'docs/index.html'),
        community: resolve(__dirname, 'community/index.html'),
        waitlist: resolve(__dirname, 'waitlist/index.html'),
        adminWaitlist: resolve(__dirname, 'admin/waitlist/index.html'),
        compare: resolve(__dirname, 'compare/index.html'),
        guides: resolve(__dirname, 'guides/index.html'),
        legal: resolve(__dirname, 'legal/index.html'),
      },
    },
  },
});
