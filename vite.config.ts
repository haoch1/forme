import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/[\\/]recharts[\\/]/.test(id)) return 'recharts';
          if (/[\\/]lucide-react[\\/]/.test(id)) return 'lucide-react';
          if (/[\\/]@?radix-ui[\\/]/.test(id)) return 'radix-ui';
          return undefined;
        },
      },
    },
  },
});
