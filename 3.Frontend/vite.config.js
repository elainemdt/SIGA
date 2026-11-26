import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El backend solo permite CORS desde http://localhost:5173 y :3000 (ver AppConfig.java).
// strictPort evita que Vite cambie a 5174 si el 5173 está ocupado (el backend rechazaría las peticiones).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true
  }
});
