import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: true,
      watch: {},
      // Proxy API calls to the PHP backend during development.
      // Default: PHP built-in server (`php -S 127.0.0.1:8090` run from the project root).
      // Override with PHP_API_TARGET env var, e.g. an XAMPP/Laragon vhost.
      proxy: {
        '/api': {
          target: process.env.PHP_API_TARGET || 'http://127.0.0.1:8090',
          changeOrigin: true,
        },
      },
    },
  };
});
