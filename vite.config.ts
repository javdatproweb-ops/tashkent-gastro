import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { executeGeminiRequest, type GeminiPayload } from './netlify/functions/gemini.ts';

function geminiLocalApiPlugin(envApiKey: string): Plugin {
  const attachMiddleware = (middlewares: {
    use: (
      route: string,
      fn: (
        req: import('node:http').IncomingMessage,
        res: import('node:http').ServerResponse,
        next: () => void,
      ) => void,
    ) => void;
  }) => {
    middlewares.use('/api/gemini', (req, res, next) => {
      if (req.method !== 'POST') {
        next();
        return;
      }

      let rawBody = '';
      req.on('data', (chunk: Buffer) => {
        rawBody += chunk.toString('utf8');
      });

      req.on('end', async () => {
        try {
          const payload = JSON.parse(rawBody || '{}') as GeminiPayload;
          const headerKey =
            typeof req.headers['x-gemini-api-key'] === 'string'
              ? req.headers['x-gemini-api-key']
              : '';
          const result = await executeGeminiRequest(payload, headerKey || envApiKey);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify(result));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(
            JSON.stringify({
              error: err instanceof Error ? err.message : 'Gemini dev middleware error',
            }),
          );
        }
      });
    });
  };

  return {
    name: 'tashkent-gastro-gemini-api',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const geminiKey = env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';

  return {
    plugins: [react(), tailwindcss(), geminiLocalApiPlugin(geminiKey)],
    build: {
      chunkSizeWarningLimit: 1000,
    },
  };
});
