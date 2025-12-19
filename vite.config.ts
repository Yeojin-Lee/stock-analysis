import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api/stock-proxy': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: (path) => {
          // Transform /api/stock-proxy?symbol=xxx -> /v8/finance/chart/xxx?range=1mo&interval=1d
          const url = new URL(path, 'http://localhost');
          const symbol = url.searchParams.get('symbol');
          return `/v8/finance/chart/${symbol}?range=1mo&interval=1d`;
        }
      },
      '/api/news-proxy': {
        target: 'https://query2.finance.yahoo.com',
        changeOrigin: true,
        rewrite: (path) => {
          const url = new URL(path, 'http://localhost');
          const symbol = url.searchParams.get('symbol');
          return `/v1/finance/search?q=${symbol}`;
        }
      }
    }
  }
})
