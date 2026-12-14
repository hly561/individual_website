// 工具定义与执行（function calling）
// ------------------------------------------------------------
// 参照 Agentlab lab10 的写法：
//   * tool() 生成 OpenAI function 定义（type=object、additionalProperties=false）
//   * executeTool() 在执行前对参数做严格校验（字段集完全匹配、字符串非空、枚举合法），
//     任何异常都转成 { error } 结果回填给模型，而不是抛出中断整个对话。

import {
  searchKnowledge,
  openKnowledge,
  listDocuments,
  openDocument
} from './_knowledge.js';

interface ToolProperty {
  type: 'string' | 'boolean';
  description: string;
  enum?: string[];
}

interface ToolParameters {
  properties: Record<string, ToolProperty>;
  required: string[];
}

function tool(name: string, description: string, properties: Record<string, ToolProperty>, required: string[]) {
  return {
    type: 'function' as const,
    function: {
      name,
      description,
      parameters: {
        type: 'object' as const,
        properties,
        required,
        additionalProperties: false
      }
    }
  };
}

const SEARCH_KNOWLEDGE = tool(
  'search_knowledge',
  '在胡乐怡的知识库中做语义检索，返回最相关的若干条知识摘要（含 id、标题、关键词、较长片段、相关度，以及该条目关联的作品集文件 documents：每条含 title、type、description 与可直接输出的 markdown 链接 url）。这是回答任何关于胡乐怡经历/项目/技能/背景问题的第一步；片段中的数字与事实即为原文，必须原样引用，不得改写。',
  {
    query: { type: 'string', description: '检索问题或关键词，例如「美团地图的数据挖掘策略」' }
  },
  ['query']
);

const OPEN_KNOWLEDGE = tool(
  'open_knowledge',
  '精读某一条知识条目的完整正文，id 必须来自 search_knowledge 的返回结果。回答前应先用它读取相关条目的原文，再基于原文作答。',
  {
    id: { type: 'string', description: '知识条目的 id，例如 intern-meituan' }
  },
  ['id']
);

const LIST_DOCUMENTS = tool(
  'list_documents',
  '列出胡乐怡的全部作品集文件（简历、产品设计方案、报告、结构图等）及其简介。当访客想进一步了解某个项目细节、要看方案文档或简历时使用。',
  {},
  []
);

const OPEN_DOCUMENT = tool(
  'open_document',
  '获取某个作品集文件的详细信息和可访问链接，id 必须来自 list_documents 的返回结果。拿到链接后应把它作为 Markdown 链接提供给访客。',
  {
    id: { type: 'string', description: '作品集文件 id，例如 resume 或 ima3-design' }
  },
  ['id']
);

export const TOOL_DEFINITIONS = [SEARCH_KNOWLEDGE, OPEN_KNOWLEDGE, LIST_DOCUMENTS, OPEN_DOCUMENT];

/** 按 lab10 的规则校验工具参数：必须是对象、字段集完全匹配、类型与非空校验、枚举校验 */
function validateArgs(parameters: ToolParameters, raw: string): Record<string, unknown> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw || '{}');
  } catch {
    throw new Error('工具参数不是合法 JSON');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('工具参数必须是 JSON 对象');
  }
  const args = parsed as Record<string, unknown>;
  const expected = Object.keys(parameters.properties);
  const actual = Object.keys(args);
  if (actual.length !== expected.length || actual.some(key => !expected.includes(key))) {
    throw new Error(`参数字段不匹配，应为：${expected.length ? expected.join(', ') : '（无参数）'}`);
  }
  for (const key of expected) {
    const def = parameters.properties[key];
    const value = args[key];
    if (def.type === 'string') {
      if (typeof value !== 'string' || !value.trim()) throw new Error(`参数 ${key} 必须是非空字符串`);
      if (def.enum && !def.enum.includes(value)) {
        throw new Error(`参数 ${key} 取值无效，可选值：${def.enum.join(', ')}`);
      }
    } else if (def.type === 'boolean' && typeof value !== 'boolean') {
      throw new Error(`参数 ${key} 必须是布尔值`);
    }
  }
  return args;
}

/** 执行一次工具调用，返回可 JSON 序列化的结果 */
export async function executeTool(name: string, rawArguments: string): Promise<unknown> {
  const definition = TOOL_DEFINITIONS.find(item => item.function.name === name);
  if (!definition) return { error: `未知工具：${name}` };

  let args: Record<string, unknown>;
  try {
    args = validateArgs(definition.function.parameters as unknown as ToolParameters, rawArguments);
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }

  try {
    switch (name) {
      case 'search_knowledge':
        return await searchKnowledge(args.query as string);
      case 'open_knowledge':
        return openKnowledge(args.id as string) ?? { error: `未找到 id 为「${args.id}」的知识条目` };
      case 'list_documents':
        return listDocuments();
      case 'open_document':
        return openDocument(args.id as string) ?? { error: `未找到 id 为「${args.id}」的作品集文件` };
      default:
        return { error: `未知工具：${name}` };
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
