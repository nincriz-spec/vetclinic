import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Lets GitHub Codespaces forward the dev server. 5174 so it can run next to VETFLOW (5173).
    host: true,
    port: 5174,
  },
});
