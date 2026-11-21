import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Proxy: when React calls "/api/...", Vite forwards it to Flask on port 5000.
    // So the frontend can use short URLs like fetch("/api/tasks"),
    // and the browser thinks everything comes from the same server.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
