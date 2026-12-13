import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Libraries go in their own files. They rarely change, so phones keep them
        // cached between website updates and only download the clinic's own code again.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('@supabase')) return 'supabase';
          if (id.includes('react-router')) return 'router';
          if (id.includes('react')) return 'react';
          return 'vendor';
        },
      },
    },
  },
  server: {
    // Lets GitHub Codespaces forward the dev server. 5174 so it can run next to VETFLOW (5173).
    host: true,
    port: 5174,
  },
});
