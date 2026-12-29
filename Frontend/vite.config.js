import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // secure:false and dropping Origin are for local development only
  const proxy = target => ({ target, changeOrigin: true, secure: false, ws: true,
    configure: p => ['proxyReq', 'proxyReqWs'].forEach(e => p.on(e, r => r.removeHeader('origin'))) })
  return {
    plugins: [react()],
    define: { global: 'globalThis' },
    server: { proxy: {
      '/api': { ...proxy(env.API_TARGET), rewrite: path => path.replace(/^\/api/, '') },
      '/websocket': proxy(env.WS_TARGET),
    } },
  }
})
