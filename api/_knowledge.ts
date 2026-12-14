// 知识库检索层（向量 RAG）
// ------------------------------------------------------------
// 参考 Agentlab 的 search → read 两段式检索：
//   searchKnowledge(query) 负责粗召回（向量余弦 + 关键词混合打分）
//   openKnowledge(id)      负责精读某一条目的完整正文
// 作品集文件通过 listDocuments / openDocument 提供给模型。
//
// 实现要点：
//   * 冷启动时把全部知识条目向量化并缓存在模块作用域，后续请求只嵌入 query；
//   * 若 embedding 接口不可用，自动降级为纯关键词检索，保证始终可用。

import {
  knowledgeEntries,
  portfolioDocuments,
  type KnowledgeEntry,
  type PortfolioDocument
} from './_knowledge-data.js';

const DEFAULT_BASE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
const DEFAULT_EMBEDDING_MODEL = 'text-embedding-v3';
const EMBEDDING_DIMENSIONS = 1024;
const EMBEDDING_BATCH_SIZE = 10;

function getApiKey(): string {
  const key = process.env.DASHSCOPE_API_KEY;
  if (!key) throw new Error('服务端未配置 DASHSCOPE_API_KEY，请在 .env.local 或 Vercel 环境变量中设置');
  return key;
}

function getBaseUrl(): string {
  return (process.env.DASHSCOPE_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

function getEmbeddingModel(): string {
  return process.env.DASHSCOPE_EMBEDDING_MODEL || DEFAULT_EMBEDDING_MODEL;
}

/** 调用 embedding 接口，支持分批。任何一批失败都会抛错，由调用方降级。 */
async function embed(texts: string[]): Promise<number[][]> {
  const vectors: number[][] = [];
  for (let i = 0; i < texts.length; i += EMBEDDING_BATCH_SIZE) {
    const batch = texts.slice(i, i + EMBEDDING_BATCH_SIZE);
    const res = await fetch(`${getBaseUrl()}/embeddings`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${getApiKey()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: getEmbeddingModel(),
        input: batch,
        dimensions: EMBEDDING_DIMENSIONS,
        encoding_format: 'float'
      })
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`Embedding 接口返回 ${res.status}${detail ? `：${detail.slice(0, 200)}` : ''}`);
    }
    const data = await res.json();
    const rows = Array.isArray(data?.data)
      ? ([...data.data] as { index: number; embedding: number[] }[]).sort((a, b) => a.index - b.index)
      : [];
    if (rows.length !== batch.length) throw new Error('Embedding 返回数量与请求不匹配');
    for (const row of rows) vectors.push(row.embedding);
  }
  return vectors;
}

function entryText(entry: KnowledgeEntry): string {
  return `${entry.title}\n关键词：${entry.keywords.join('、')}\n${entry.content}`;
}

// 模块作用域缓存：热实例复用，冷启动构建一次
let indexPromise: Promise<Map<string, number[]>> | null = null;

async function buildIndex(): Promise<Map<string, number[]>> {
  const vectors = await embed(knowledgeEntries.map(entryText));
  const map = new Map<string, number[]>();
  knowledgeEntries.forEach((entry, i) => map.set(entry.id, vectors[i]));
  return map;
}

async function getIdIndex(): Promise<Map<string, number[]> | null> {
  if (!indexPromise) indexPromise = buildIndex();
  try {
    return await indexPromise;
  } catch {
    // 失败后清空缓存，允许下次请求重试；期间自动降级为关键词检索
    indexPromise = null;
    return null;
  }
}

function cosine(a: number[], b: number[]): number {
  let dot = 0;
  let na = 0;
  let nb = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/** 中英文分词：拉丁词 + 中文单字 + 中文二元组，用于关键词打分 */
function tokenize(text: string): Set<string> {
  const lower = text.toLowerCase();
  const tokens = new Set<string>();
  for (const word of lower.match(/[a-z0-9]+/g) || []) tokens.add(word);
  const cjk = lower.match(/[\u4e00-\u9fa5]/g) || [];
  for (let i = 0; i < cjk.length; i++) {
    tokens.add(cjk[i]);
    if (i < cjk.length - 1) tokens.add(cjk[i] + cjk[i + 1]);
  }
  return tokens;
}

function keywordScore(queryTokens: Set<string>, entry: KnowledgeEntry): number {
  if (!queryTokens.size) return 0;
  const entryTokens = tokenize(`${entry.title} ${entry.keywords.join(' ')} ${entry.content}`);
  let hit = 0;
  for (const token of queryTokens) if (entryTokens.has(token)) hit += 1;
  return hit / queryTokens.size;
}

function snippet(text: string, limit = 600): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length <= limit ? flat : `${flat.slice(0, limit - 1)}…`;
}

export interface KnowledgeHit {
  id: string;
  title: string;
  keywords: string[];
  score: number;
  snippet: string;
  /** 与该条目关联的作品集文件（含可直接输出的 Markdown 链接） */
  documents: RelatedDocument[];
}

/**
 * 粗召回：向量余弦 + 关键词混合打分，返回按相关性排序的条目摘要。
 * embedding 不可用时自动退化为关键词检索。
 */
export async function searchKnowledge(query: string, topK = 5): Promise<KnowledgeHit[]> {
  const index = await getIdIndex();
  let queryVector: number[] | null = null;
  if (index) {
    try {
      queryVector = (await embed([query]))[0];
    } catch {
      queryVector = null;
    }
  }

  const queryTokens = tokenize(query);
  const ranked = knowledgeEntries
    .map(entry => {
      const kw = keywordScore(queryTokens, entry);
      const vector = queryVector && index?.has(entry.id) ? cosine(queryVector, index.get(entry.id)!) : 0;
      const score = vector > 0 ? 0.7 * vector + 0.3 * kw : kw;
      return { entry, score };
    })
    .sort((a, b) => b.score - a.score);

  const filtered = ranked.filter(item => item.score >= 0.15);
  const chosen = (filtered.length ? filtered : ranked.slice(0, 1)).slice(0, topK);

  return chosen.map(({ entry, score }) => ({
    id: entry.id,
    title: entry.title,
    keywords: entry.keywords,
    score: Number(score.toFixed(4)),
    snippet: snippet(entry.content),
    documents: relatedDocuments(entry.id)
  }));
}

export interface RelatedDocument {
  id: string;
  title: string;
  type: PortfolioDocument['type'];
  description: string;
  url: string;
  /** 可直接原样输出的 Markdown 链接，禁止改写 */
  markdown: string;
}

/** 生成可直接输出的 Markdown 链接 */
function docLink(title: string, file: string): { url: string; markdown: string } {
  const url = encodeURI(file);
  return { url, markdown: `[📄 ${title}](${url})` };
}

/** 取某知识条目关联的作品集文件（含可直接输出的 Markdown 链接） */
function relatedDocuments(entryId: string): RelatedDocument[] {
  return portfolioDocuments
    .filter(doc => doc.relatedTo === entryId)
    .map(doc => ({
      id: doc.id,
      title: doc.title,
      type: doc.type,
      description: doc.description,
      ...docLink(doc.title, doc.file)
    }));
}

export interface KnowledgeDetail {
  id: string;
  title: string;
  keywords: string[];
  content: string;
  source?: string;
  /** 与该条目关联的作品集文件；非空时回答中必须附上链接 */
  documents: RelatedDocument[];
}

/** 精读：返回某条目的完整正文，以及该条目关联的作品集文件 */
export function openKnowledge(id: string): KnowledgeDetail | null {
  const entry = knowledgeEntries.find(item => item.id === id);
  if (!entry) return null;
  return {
    id: entry.id,
    title: entry.title,
    keywords: entry.keywords,
    content: entry.content,
    source: entry.source,
    documents: relatedDocuments(entry.id)
  };
}

export interface DocumentSummary {
  id: string;
  title: string;
  type: PortfolioDocument['type'];
  description: string;
  url: string;
  markdown: string;
}

/** 列出全部作品集文件（含可直接输出的 Markdown 链接） */
export function listDocuments(): DocumentSummary[] {
  return portfolioDocuments.map(doc => ({
    id: doc.id,
    title: doc.title,
    type: doc.type,
    description: doc.description,
    ...docLink(doc.title, doc.file)
  }));
}

export interface DocumentDetail extends DocumentSummary {
  hint: string;
}

/** 精读：返回某作品集文件的元信息与可访问链接 */
export function openDocument(id: string): DocumentDetail | null {
  const doc = portfolioDocuments.find(item => item.id === id);
  if (!doc) return null;
  return {
    id: doc.id,
    title: doc.title,
    type: doc.type,
    description: doc.description,
    ...docLink(doc.title, doc.file),
    hint: '如需向访客展示该文件，请直接原样输出 markdown 字段的内容，不要改写或自行构造 URL。'
  };
}
