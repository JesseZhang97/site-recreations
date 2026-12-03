import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'

const STATIC_PAGES = ['record-wall', 'kv-freight', 'art-toys', 'archviz-studio', 'oasis-retreat', 'safari-lodge', 'infinity-zoom', 'box-set', 'ceramics-shop']

function rewriteStaticPages() {
  const rewrite = (req: IncomingMessage, _res: ServerResponse, next: () => void) => {
    const url = req.url?.split('?')[0] ?? ''
    const query = req.url?.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
    for (const name of STATIC_PAGES) {
      if (url === `/${name}` || url === `/${name}/`) {
        req.url = `/${name}/index.html${query}`
        break
      }
    }
    next()
  }

  return {
    name: 'rewrite-static-pages',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(rewrite)
    },
    configurePreviewServer(server: PreviewServer) {
      server.middlewares.use(rewrite)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [rewriteStaticPages(), react()],
})
