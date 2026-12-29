import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import viteCompression from 'vite-plugin-compression';
import { generateSeoHtml } from './seo-plugin.js';

const START_PAGE_PATHS = new Set(['/start', '/start/']);

function rewriteStartPage(req, _res, next) {
  const [pathname, query = ''] = req.url.split('?');

  if (START_PAGE_PATHS.has(pathname)) {
    req.url = `/start/index.html${query ? `?${query}` : ''}`;
  }

  next();
}

function serveStaticStartPage() {
  return {
    name: 'serve-static-start-page',
    configureServer(server) {
      server.middlewares.use(rewriteStartPage);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteStartPage);
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  optimizeDeps: {
    rolldownOptions: {
      plugins: [{
        name: 'omit-react-devtools-invite',
        transform(code, id) {
          if (!id.endsWith('react-dom-client.development.js')) return;
          // Omit only the startup invitation in Vite's development bundle.
          return code.replace(/console\.info\(\s*(?="%cDownload the React DevTools )/, 'void (');
        }
      }]
    }
  },
  plugins: [serveStaticStartPage(), react(), viteCompression(), generateSeoHtml()]
})
