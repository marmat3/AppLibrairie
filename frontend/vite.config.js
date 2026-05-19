import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Expose le serveur sur le réseau local pour l'accès mobile
    host: true,
    port: 3000,
  },
})
