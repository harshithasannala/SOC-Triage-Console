import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Runs the mock API inside the development server, so "npm run dev" is the only process needed. */
function mockApiPlugin(): Plugin {
  return {
    name: 'mock-api',
    apply: 'serve',
    async configureServer(server) {
      const { createNodeHandler } = (await server.ssrLoadModule(
        '/mock-api/node-handler.ts',
      )) as typeof import('./mock-api/node-handler');
      const handle = createNodeHandler(fileURLToPath(new URL('.', import.meta.url)));
      server.middlewares.use((request, response, next) => {
        if (request.url?.startsWith('/api/')) void handle(request, response);
        else next();
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  // Relative paths let the static build run from any folder on a web host.
  base: './',
  plugins: [react(), mockApiPlugin()],
  // Saving an action writes data/state.json, which must not reload the page.
  server: { port: 5173, watch: { ignored: ['**/data/**'] } },
  build: {
    outDir: mode === 'static' ? 'dist-static' : 'dist',
    // The static build carries the sample data in one file of about 700 kB, loaded separately.
    chunkSizeWarningLimit: 1000,
  },
}));
