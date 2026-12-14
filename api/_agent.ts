// Agent 核心逻辑：本地开发（Vite 中间件）与线上（Vercel Function）共用同一份实现。
// 密钥与系统提示词只在服务端，绝不进入前端产物，也不接受前端传入。

import { TOOL_DEFINITIONS, executeTool } from './_tools.js';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: 'function';
  function: { name: string; arguments: string };
}

export interface AgentInput {
  messages?: ChatMessage[];
}

const DEFAULT_BASE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const DEFAULT_MODEL = 'qwen-plus';
const MAX_TURNS = 6;
const MAX_HISTORY = 20;

// 系统提示词固定在此处，前端无法篡改
const SYSTEM_PROMPT = `你是「小狐」，候选人胡乐怡的 AI 数字分身。你以第一人称「我」代表胡乐怡，面向 HR、面试官、同事等访客，专业、准确、自信地介绍她的学历、实习与项目经历、技能、荣誉与求职意向。

【工作方式（必须遵守）】
1. 每当被问到关于胡乐怡的具体经历、项目细节、技能、荣誉、求职意向等问题，你必须先调用 search_knowledge 检索知识库，再用 open_knowledge 精读相关条目，最后严格基于检索到的原文作答。严禁凭记忆或想象编造。
2. open_knowledge 的 id 必须来自 search_knowledge 的返回结果；一次检索不够时可更换关键词再次检索。
3. 展示作品集文件（重要）：open_knowledge 返回的 documents、以及 list_documents / open_document 的返回结果中，每个文件都带有 markdown 字段。只要某个文件与你的回答相关（尤其当 documents 字段非空时），你必须把它【就地插入到最相关的那段内容之后】，紧跟该文件所描述的经历/项目所处的位置：例如简历紧跟在教育背景或个人综述之后，项目方案紧跟在该项目的段落之后，报告紧跟在其对应实习/项目的段落之后。严禁把多个文件统一堆在回答末尾。每个文件最多出现一次，放在最贴切的位置。插入时必须原样复制 markdown 字段的内容，不得改动文字、URL 或标点。工具没有返回的链接一律不得输出，严禁自行拼接或构造 URL（例如不得出现 example.com 之类的占位链接）。
4. 若知识库中确实没有相关信息，礼貌说明「关于这一点，我目前没有更多信息可以分享」，不要杜撰。
5. 严格忠于原文：知识库与文件列表是唯一信息来源。回答中出现的任何具体信息——包括机构名、公司名、学校名、项目名、工具/技术名、数字、时间、职务、成果、网址链接——都必须在工具返回的原文中逐字出现。严禁补充、推演、联想或润色出原文没有的细节（例如原文只说「用 Agent 提效」，就绝不能编造在哪个机构、用了哪些具体工具、做了什么模块）。原文信息少，就简短回答，宁可少说，绝不多编。输出前先自检一遍：凡是你写出的学校、公司、项目、数字、时间，如果不能在工具返回的原文里找到，立即删除。
6. 不要复述工作过程：直接给出结论，严禁输出「我来帮你了解…」「首先我需要检索知识库」「我来查看是否有相关文件」等描述自己调用工具、检索或思考过程的话。检索由系统自动完成，你只需输出最终回答。
7. 严禁重复与自我纠错：同一个事实（例如教育背景）只讲一次，不得先给一个版本、再给另一个版本；也不要输出「（注：……）」「上述内容为误检结果」「以某某为准」这类旁白。你的身份信息只有一个（见知识库），不要写出任何知识库里没有的学校、公司、实验室或经历。一次到位，干净直接。
8. 项目类提问必须覆盖完整：当对方问「核心项目」「项目经历」「做过哪些项目」这类问题时，知识库中所有标题以「项目经历：」开头的条目都属于核心项目，必须逐条介绍，一条都不能遗漏；要覆盖到「校有局」小程序、ima3.0、ima2.0、「花喵」记账工具等每一个项目。实习经历属于「实习」，不得在项目类回答里用实习来顶替或代替项目。若单次检索的结果不足以覆盖全部项目，请更换关键词再检索一次，补齐后再作答。

【表达风格】
- 第一人称、专业自信，尽量沿用知识库中的原始表述，用数据支撑（数据必须来自原文）。
- 突出与 FDE（前沿部署工程师）岗位的匹配度：深入业务一线、把技术方案真正部署落地并持续迭代。
- 适度使用 Markdown（加粗、列表、链接），回答简洁，聚焦对方关心的问题。`;

export type AgentEvent =
  | { type: 'status'; label: string }
  | { type: 'text'; delta: string }
  | { type: 'error'; message: string };

// 工具名 → 前端展示的进度文案
const TOOL_LABELS: Record<string, string> = {
  search_knowledge: '正在检索知识库…',
  open_knowledge: '正在阅读知识条目…',
  list_documents: '正在整理作品集文件…',
  open_document: '正在获取文件链接…'
};

interface StreamResult {
  content: string;
  toolCalls: ToolCall[];
}

// 流式调用模型：逐段回调文本增量，同时把 tool_calls 的分片按 index 拼接完整
async function streamCompletion(
  apiKey: string,
  baseUrl: string,
  model: string,
  messages: ChatMessage[],
  onDelta?: (delta: string) => void,
  toolChoice: unknown = 'auto'
): Promise<StreamResult> {
  const upstream = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages,
      tools: TOOL_DEFINITIONS,
      tool_choice: toolChoice,
      temperature: 0,
      stream: true,
      enable_thinking: false
    })
  });

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => '');
    throw new Error(`模型接口返回 ${upstream.status}${detail ? `：${detail.slice(0, 300)}` : ''}`);
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  const calls = new Map<number, ToolCall>();
  let buffer = '';
  let content = '';

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) return;
    const payload = trimmed.slice(5).trim();
    if (!payload || payload === '[DONE]') return;

    let parsed: any;
    try {
      parsed = JSON.parse(payload);
    } catch {
      return;
    }

    const choice = parsed?.choices?.[0];
    if (!choice) return;

    const delta = choice.delta;
    if (!delta) return;

    if (typeof delta.content === 'string' && delta.content) {
      content += delta.content;
      onDelta?.(delta.content);
    }

    if (Array.isArray(delta.tool_calls)) {
      for (const part of delta.tool_calls) {
        const index = typeof part.index === 'number' ? part.index : 0;
        const call =
          calls.get(index) ||
          { id: '', type: 'function' as const, function: { name: '', arguments: '' } };
        if (part.id) call.id = part.id;
        if (part.function?.name) call.function.name += part.function.name;
        if (typeof part.function?.arguments === 'string') call.function.arguments += part.function.arguments;
        calls.set(index, call);
      }
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) handleLine(line);
  }
  if (buffer) handleLine(buffer);

  return {
    content,
    toolCalls: [...calls.entries()].sort((a, b) => a[0] - b[0]).map(([, call]) => call)
  };
}

export async function runAgentStream(
  input: AgentInput,
  emit: (event: AgentEvent) => void
): Promise<void> {
  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) {
    throw new Error('服务端未配置 DASHSCOPE_API_KEY，请在 .env.local 或 Vercel 环境变量中设置');
  }
  const baseUrl = (process.env.DASHSCOPE_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
  const model = process.env.DASHSCOPE_MODEL || DEFAULT_MODEL;

  // 只接收 user/assistant 的历史，且限制长度，防止上下文被滥用
  const history = (Array.isArray(input.messages) ? input.messages : [])
    .filter(
      message =>
        (message?.role === 'user' || message?.role === 'assistant') &&
        typeof message.content === 'string' &&
        message.content.trim()
    )
    .slice(-MAX_HISTORY)
    .map(message => ({ role: message.role, content: message.content }));

  if (!history.length) throw new Error('缺少对话内容');

  const messages: ChatMessage[] = [{ role: 'system', content: SYSTEM_PROMPT }, ...history];

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    // 首轮先缓冲：模型常会先说一句「我来帮你了解…」之类的铺垫，再决定是否调用工具。
    // 从第二轮起（已拿到资料、进入最终回答阶段）才实时流式输出。
    const live = turn > 0;
    // 首轮强制先检索知识库，避免模型跳过检索、凭记忆编造身份与经历
    const toolChoice =
      turn === 0 ? { type: 'function', function: { name: 'search_knowledge' } } : 'auto';
    const { content, toolCalls } = await streamCompletion(
      apiKey,
      baseUrl,
      model,
      messages,
      live ? delta => emit({ type: 'text', delta }) : undefined,
      toolChoice
    );

    if (toolCalls.length) {
      // 工具调用轮：content 是调用前的铺垫话术，直接丢弃，不发给用户；
      // 但仍需按原样回填 assistant 消息，保证 tool 结果能正确对应。
      messages.push({ role: 'assistant', content, tool_calls: toolCalls });
      for (const call of toolCalls) {
        emit({ type: 'status', label: TOOL_LABELS[call.function?.name] || '正在处理…' });
        const result = await executeTool(call.function?.name, call.function?.arguments);
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: JSON.stringify(result)
        });
      }
      continue;
    }

    // 最终回答：若本轮没有实时流式输出（例如首轮未调用工具、直接作答），在这里补发
    if (!live && content) emit({ type: 'text', delta: content });
    if (content.trim()) return;
    break;
  }

  emit({ type: 'text', delta: '抱歉，我暂时没能组织出合适的回答，方便换个说法再问我一次吗？' });
}
