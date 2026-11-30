import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project site: https://marius-vrancianu.github.io/feaa-rpa/
export default defineConfig({
  base: '/feaa-rpa/',
  plugins: [react()],
});
