import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  server: {
    proxy: {
      '/api': {
        target: 'https://media1.edu.metropolia.fi',
        changeOrigin: true,
        secure: false,
        rewrite: path => path.replace(/^\/api/, ''),
        },
    },
  },
  plugins: [
    VitePWA({
      injectRegister: 'auto',
      registerType: 'autoUpdate',
      devOptions: { enabled: false },
      workbox: { navigateFallback: '/offline.html' },
      includeAssets: ['offline.html', 'styles.css'],
      manifest: { name: 'Opiskelijaravintolat', short_name: 'Ravintolat', start_url: './index.html' },
    }),
  ],
});
