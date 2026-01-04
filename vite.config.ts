import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.mkv'],
  optimizeDeps: {
    // Prebundle heavier UI libs to speed up cold start in dev
    include: ['framer-motion', 'lucide-react', 'react-router-dom'],
  },
});
