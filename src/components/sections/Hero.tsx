import { motion } from 'framer-motion';
import { useState, useEffect, useRef, Fragment } from 'react';
import {
  Loader2,
  Sparkles,
  GraduationCap,
  Briefcase,
  FolderKanban,
  Award,
  Trash2
} from 'lucide-react';
import Button from '@/components/ui/Button';

// AI Agent 能力介绍：告诉访客这个助手能做什么
const agentCapabilities = [
  { icon: GraduationCap, title: '学历背景', desc: '学校、专业、GPA 与专业排名' },
  { icon: Briefcase, title: '实习经历', desc: '展示四段实习的业务背景、负责工作及核心产出' },
  { icon: FolderKanban, title: '项目经历', desc: '展开项目痛点、方案设计与关键数据' },
  { icon: Award, title: '技能与荣誉', desc: '核心技能、奖项荣誉与语言能力' }
];

// 预设问题：渲染在首条问候语下方，点击后直接发送
const agentExamples = [
  '介绍一下你的学历背景',
  '介绍一下你的实习经历',
  '介绍一下你的核心项目',
  '你掌握哪些技能？',
  '你获得过哪些奖项荣誉？',
  '你为什么适合 FDE？'
];

// 文档类扩展名：命中时渲染为文件卡片
const FILE_EXT = /\.(pdf|png|jpe?g|webp|gif|svg|html?)(?:[?#].*)?$/i;

/** 由文件名推断类型标签与配色 */
function fileBadge(name: string): { tag: string; tone: string } {
  const ext = (name.match(/\.([a-z0-9]+)(?:[?#].*)?$/i)?.[1] || '').toLowerCase();
  if (ext === 'pdf') return { tag: 'PDF', tone: 'bg-red-50 text-red-600' };
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
    return { tag: '图片', tone: 'bg-emerald-50 text-emerald-600' };
  }
  if (ext === 'html' || ext === 'htm') return { tag: 'HTML', tone: 'bg-sky-50 text-sky-600' };
  return { tag: '文件', tone: 'bg-primary/10 text-primary' };
}

/** 生成一个可点击的链接：文件渲染成卡片，其余保持普通链接 */
function buildLink(href: string, label: string): string {
  const safeHref = href.replace(/"/g, '%22');
  const target = `href="${safeHref}" target="_blank" rel="noopener noreferrer"`;

  // 非文件链接（例如站内锚点）保持普通链接样式
  if (!FILE_EXT.test(href)) {
    return `<a ${target} class="underline text-primary">${label}</a>`;
  }

  // 解析出纯文件名：去掉模型加的前缀 emoji，并从路径中取最后一段
  let raw = label.replace(/^[\s📄📎]+/u, '').trim();
  try {
    raw = decodeURIComponent(raw);
  } catch {
    // 保留原值
  }
  const name = (raw.split(/[/\\]/).pop() || raw).trim();
  const safeName = name.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const { tag, tone } = fileBadge(name);

  return `<a ${target} class="group my-0.5 flex w-fit max-w-full items-center gap-3 rounded-lg border border-gray-200 bg-white py-2.5 pl-2.5 pr-4 no-underline shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
    <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md ${tone} text-[11px] font-bold tracking-wide">${tag}</span>
    <span class="truncate text-sm font-medium text-gray-800 group-hover:text-primary">${safeName}</span>
  </a>`;
}

// 流式输出期间，隐藏尾部尚未闭合的 Markdown 标记。
// 模型是逐字吐字的，链接、加粗、标题在「还没收尾」时会以原始语法显示，
// 例如先出现 [📄 简历](/%E8%83%A1... 再变成卡片，因此这里把未完成的尾巴暂时隐去。
function hideStreamingMarkdown(text: string): string {
  let out = text;

  // 1) 尾部是尚未闭合的链接（[标签 或 [标签](地址），整体隐去，避免露出编码 URL
  const open = out.lastIndexOf('[');
  if (open !== -1 && /^\[[^\]]*\]?(\([^)]*)?$/.test(out.slice(open))) {
    out = out.slice(0, open);
  }

  // 2) 落单的 **（加粗还没闭合）：去掉这两个字符，正文照常显示，闭合后再变粗
  if ((out.match(/\*\*/g) || []).length % 2 === 1) {
    const last = out.lastIndexOf('**');
    out = out.slice(0, last) + out.slice(last + 2);
  }

  // 3) 行首只打了标题符号、正文还没跟上（如「###」）
  return out.replace(/(^|\n)[ \t]*#{1,6}[ \t]*$/, '$1');
}

// 极简 markdown 渲染：加粗、行内代码、链接（Markdown / 绝对 / 站内相对）、换行
function renderMessage(content: string): string {
  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  let html = escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');

  // Markdown 标题（# ~ ######）：渲染成加粗的分行标题，避免字面量井号直接显示
  html = html.replace(
    /^[ \t]*(#{1,6})[ \t]+([^\n]+)\n?/gm,
    (_m, hashes: string, text: string) =>
      `<div class="mb-0.5 mt-1.5 font-semibold text-gray-900 first:mt-0 ${
        hashes.length <= 2 ? 'text-base' : 'text-sm'
      }">${text}</div>`
  );

  // 用占位符暂存链接，避免不同类型的链接相互干扰。
  // 文件卡片用另一种占位符，便于随后清理它前后的列表符号与冒号。
  const anchors: string[] = [];
  const stash = (href: string, label: string) => {
    anchors.push(buildLink(href, label));
    const mark = FILE_EXT.test(href) ? '\uE001' : '\uE000';
    return `${mark}${anchors.length - 1}${mark}`;
  };

  // 真实作品集文件都是站内相对路径（/ 开头）。模型偶尔会编造外部链接（如 example.com），
  // 这里只把站内相对链接渲染成可点击链接，其余一律降级为纯文本，避免出现坏链。
  const isInternalLink = (href: string) => href.startsWith('/');

  html = html
    // [文本](地址)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, href: string) =>
      isInternalLink(href) ? stash(href, label) : label
    )
    // 裸 http(s) 链接：一律不渲染（真实内容不依赖外链）
    .replace(/https?:\/\/[^\s)<\]]+/g, () => '')
    // 站内相对文件链接，例如 /ima3.0%20产品设计方案.pdf
    .replace(/\/[^\s)\]<>"']+\.(?:pdf|png|jpe?g|svg|html)/gi, m => stash(m, m));

  // 文件卡片已独占一行，清掉它前面残留的 Markdown 列表符号（- / * / 1.）和紧跟其后的冒号，
  // 避免出现孤立的「-」「1.」与「：」。
  html = html
    .replace(/(^|\n)[ \t]*(?:[-*•][ \t]+|\d+\.[ \t]+)(?=\uE001)/g, '$1')
    .replace(/(\uE001\d+\uE001)[ \t]*[：:][ \t]*/g, '$1');

  html = html.replace(/[\uE000\uE001](\d+)[\uE000\uE001]/g, (_m, index: string) => anchors[Number(index)]);
  return html.replace(/\n/g, '<br/>');
}

// 对话消息类型
type ChatMessage = { role: 'user' | 'assistant'; content: string };

// 开场问候语：首次访问或清空历史后展示
const GREETING = '你好，我是小狐，胡乐怡的 AI 数字分身。经历、项目、技能、求职意向，都可以直接问我。';

// 对话历史在 localStorage 中的键名
const CHAT_STORAGE_KEY = 'xiaohu-chat-history';

// 读取上次的对话历史；无数据或数据损坏时回退到开场问候
function loadChatHistory(): ChatMessage[] {
  const fallback: ChatMessage[] = [{ role: 'assistant', content: GREETING }];
  try {
    const raw = window.localStorage.getItem(CHAT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length) return parsed as ChatMessage[];
  } catch {
    // 忽略解析异常，回退到初始问候
  }
  return fallback;
}

export default function Hero() {
  const [chatInput, setChatInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState('思考中…');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(loadChatHistory);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // 新消息进来后自动滚到底部
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatMessages, isSending]);

  // 一轮回答结束后写入 localStorage，刷新页面后可恢复对话历史
  useEffect(() => {
    if (isSending) return;
    try {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(chatMessages));
    } catch {
      // 隐私模式或超出配额时忽略，不影响正常对话
    }
  }, [chatMessages, isSending]);

  // 清空对话：恢复到开场问候，并清除本地缓存
  const clearChat = () => {
    if (isSending) return;
    setChatMessages([{ role: 'assistant', content: GREETING }]);
    try {
      window.localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // 忽略存储异常
    }
  };

  const sendChat = async (override?: string) => {
    const text = (override ?? chatInput).trim();
    if (!text || isSending) return;

    // 先把用户消息加入对话，并占位一条空的 assistant 消息，流式增量会依次追加进去
    const nextMessages = [...chatMessages, { role: 'user' as const, content: text }];
    setChatMessages([...nextMessages, { role: 'assistant', content: '' }]);
    setChatInput('');
    setIsSending(true);
    setStatus('思考中…');

    const appendToLast = (delta: string) =>
      setChatMessages(prev => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        copy[copy.length - 1] = { ...last, content: last.content + delta };
        return copy;
      });
    const failLast = (message: string) =>
      setChatMessages(prev => {
        const copy = [...prev];
        const last = copy[copy.length - 1];
        copy[copy.length - 1] = {
          ...last,
          content: last.content ? `${last.content}\n\n${message}` : message
        };
        return copy;
      });

    try {
      // 统一走后端代理：系统提示词、知识库检索与工具调用都在服务端完成
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `HTTP ${res.status}`);
      }

      // 逐行解析 NDJSON 事件流
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let received = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.trim()) continue;
          let event: { type?: string; delta?: string; label?: string; message?: string };
          try {
            event = JSON.parse(line);
          } catch {
            continue;
          }
          if (event.type === 'text' && event.delta) {
            received += event.delta;
            appendToLast(event.delta);
          } else if (event.type === 'status' && event.label) {
            setStatus(event.label);
          } else if (event.type === 'error') {
            throw new Error(event.message || '服务异常');
          }
        }
      }

      if (!received.trim()) {
        failLast('抱歉，我暂时没能组织出合适的回答，方便换个说法再问我一次吗？');
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '未知错误';
      failLast(`抱歉，请求出现问题：${message}`);
    } finally {
      setIsSending(false);
      setStatus('思考中…');
    }
  };

  return (
    <section id="home" className="min-h-screen bg-white relative overflow-hidden text-gray-900">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div className="hidden"></div>
      <div className="hidden"></div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-20">
        <div className="flex flex-col items-center text-center gap-8 min-h-[80vh]">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8 w-full"
          >
            <div className="space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="space-y-10 sm:space-y-14"
              >
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                  <img
                    src="/avatar.jpg"
                    alt="胡乐怡"
                    className="w-36 h-auto flex-shrink-0"
                  />
                  <div className="text-left">
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">胡乐怡</h1>
                    <div className="mt-2 grid grid-cols-1 gap-1 text-gray-700">
                      <div className="text-sm sm:text-base">电话：13957111213</div>
                      <div className="text-sm sm:text-base">邮箱：1603452872@qq.com</div>
                      <div className="text-sm sm:text-base">意向岗位：FDE（前沿部署工程师）</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 sm:space-y-3">
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">个人核心优势</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    <div className="rounded-xl border border-gray-100 bg-white shadow-sm p-6 hover:shadow-md transition-shadow hover:-translate-y-0.5 transition-transform">
                      <div className="h-1 w-12 bg-primary rounded-full mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Native</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        持续追踪 AI 前沿动态，理解 Agent、RAG、MCP、Context Engineering 等概念，擅长把 AI 技术快速部署为可交付方案。
                      </p>
                    </div>
                    <div className="rounded-xl border border-gray-100 bg-white shadow-sm p-6 hover:shadow-md transition-shadow hover:-translate-y-0.5 transition-transform">
                      <div className="h-1 w-12 bg-primary rounded-full mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">技术+业务复合背景</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        懂算法原理也懂用户需求，能深入业务一线发现痛点，并转化为详细可行的技术方案推动端到端落地。
                      </p>
                    </div>
                    <div className="rounded-xl border border-gray-100 bg-white shadow-sm p-6 hover:shadow-md transition-shadow hover:-translate-y-0.5 transition-transform">
                      <div className="h-1 w-12 bg-primary rounded-full mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">多行业交付经验</h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        拥有大厂、央国企、初创公司经历，覆盖地图、AI、广告、电商、教育、医疗等业务，熟悉不同体量企业的协作模式。
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="hidden" />
            </div>

            {/* AI Agent：主页直接对话 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="relative w-full overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 via-white to-primary/10 p-6 sm:p-8 text-left"
            >
              <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-8">
                {/* 左：介绍 + 能力 */}
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Agent
                  </span>
                  <h3 className="mt-4 text-xl sm:text-2xl font-bold text-gray-900">
                    和我的 AI 数字分身「小狐」直接对话
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                    您可以向小狐提问，它会回答您关心的问题并展示我过往的项目作品集以及成果。
                  </p>
                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {agentCapabilities.map(({ icon: Icon, title, desc }) => (
                      <div key={title} className="rounded-xl border border-gray-100 bg-white/80 p-4">
                        <Icon className="h-5 w-5 text-primary" />
                        <h4 className="mt-3 text-sm font-semibold text-gray-900">{title}</h4>
                        <p className="mt-1 text-xs text-gray-600 leading-relaxed">{desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 右：内嵌对话 */}
                <div className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                  <div className="flex items-center gap-2 border-b px-4 py-3">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <div className="text-sm font-semibold text-gray-900">小狐</div>
                    <button
                      onClick={clearChat}
                      disabled={isSending}
                      className="ml-auto inline-flex items-center gap-1 text-xs text-gray-400 transition-colors hover:text-primary disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      清空
                    </button>
                  </div>

                  <div ref={chatScrollRef} className="h-[320px] overflow-y-auto px-4 py-4 space-y-3">
                    {chatMessages.map((m, i) => {
                      const streaming = isSending && i === chatMessages.length - 1 && m.role === 'assistant';
                      return (
                        <Fragment key={i}>
                          <div className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            {streaming && !m.content ? (
                              <div className="flex items-center gap-2 rounded-lg rounded-bl-none bg-gray-100 px-3 py-2 text-sm text-gray-800">
                                <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
                                <span>{status}</span>
                              </div>
                            ) : m.content ? (
                              <div
                                className={`max-w-[85%] px-3 py-2 rounded-lg text-sm leading-relaxed ${
                                  m.role === 'user'
                                    ? 'bg-primary text-white rounded-br-none'
                                    : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                }`}
                                dangerouslySetInnerHTML={{
                                  __html: renderMessage(
                                    streaming ? hideStreamingMarkdown(m.content) : m.content
                                  )
                                }}
                              />
                            ) : null}
                          </div>
                          {/* 预设问题紧跟首条问候语 */}
                          {i === 0 && m.role === 'assistant' && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {agentExamples.map(question => (
                                <button
                                  key={question}
                                  onClick={() => sendChat(question)}
                                  disabled={isSending}
                                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-700 transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
                                >
                                  {question}
                                </button>
                              ))}
                            </div>
                          )}
                        </Fragment>
                      );
                    })}
                  </div>

                  <div className="border-t px-3 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={chatInput}
                        onChange={e => setChatInput(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') sendChat();
                        }}
                        disabled={isSending}
                        className="flex-1 border rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                        placeholder="有什么想问我的，尽管开口"
                      />
                      <Button size="sm" onClick={() => sendChat()} disabled={isSending}>
                        {isSending ? '思考中…' : '发送'}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </section>
  );
}
