import type { VercelRequest, VercelResponse } from '@vercel/node';
import { runAgentStream, type AgentEvent, type ChatMessage } from './_agent.js';

// 前端唯一入口：POST /api/agent { messages }
// 以 NDJSON 流式返回，每行一个事件：{"type":"status"|"text"|"error", ...}
// 系统提示词与工具调用均由服务端掌控，前端只传对话历史。
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: '仅支持 POST 请求' });
    return;
  }

  let messages: ChatMessage[] | undefined;
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    messages = body.messages;
  } catch {
    res.status(400).json({ error: '请求体不是合法 JSON' });
    return;
  }

  res.writeHead(200, {
    'Content-Type': 'application/x-ndjson; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive'
  });
  const write = (event: AgentEvent) => res.write(`${JSON.stringify(event)}\n`);

  try {
    await runAgentStream({ messages }, write);
  } catch (error) {
    write({ type: 'error', message: error instanceof Error ? error.message : '服务异常，请稍后重试' });
  } finally {
    res.end();
  }
}
