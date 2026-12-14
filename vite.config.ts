import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';

// 本地开发时把 /api/agent 请求交给与线上同一份 Agent 逻辑处理，
// 这样 npm run dev 也能正常调用后端，无需额外起 vercel dev。
function localAgentApi(): Plugin {
  return {
    name: 'local-agent-api',
    configureServer(server) {
      server.middlewares.use('/api/agent', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: '仅支持 POST 请求' }));
          return;
        }

        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) chunks.push(chunk as Buffer);
          const raw = Buffer.concat(chunks).toString('utf-8');
          const body = raw ? JSON.parse(raw) : {};
          const { runAgentStream } = await server.ssrLoadModule('/api/_agent.ts');

          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          const write = (event: unknown) => res.write(`${JSON.stringify(event)}\n`);

          await runAgentStream({ messages: body.messages }, write);
          res.end();
        } catch (error) {
          const message = error instanceof Error ? error.message : '服务异常，请稍后重试';
          const payload = JSON.stringify({ type: 'error', message });
          if (res.headersSent) {
            res.write(`${payload}\n`);
            res.end();
            return;
          }
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: message }));
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 把 .env.local 中的服务端变量注入 process.env，供本地 /api/agent 中间件读取
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of [
    'DASHSCOPE_API_KEY',
    'DASHSCOPE_BASE_URL',
    'DASHSCOPE_MODEL',
    'DASHSCOPE_EMBEDDING_MODEL'
  ]) {
    if (env[key]) process.env[key] = env[key];
  }

  return {
    build: {
      sourcemap: 'hidden',
    },
    plugins: [
      react({
        babel: {
          plugins: [
            'react-dev-locator',
          ],
        },
      }),
      traeBadgePlugin({
        variant: 'dark',
        position: 'bottom-right',
        prodOnly: true,
        clickable: true,
        clickUrl: 'https://www.trae.ai/solo?showJoin=1',
        autoTheme: true,
        autoThemeTarget: '#root'
      }),
      tsconfigPaths(),
      localAgentApi(),
    ],
  };
})
