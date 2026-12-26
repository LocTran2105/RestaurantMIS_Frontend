import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Cổng phải trùng với app.cors.allowed-origins ở backend
  server: { port: 5173, strictPort: true },
});
