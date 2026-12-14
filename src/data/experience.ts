export interface Experience {
  id: number;
  company: string;
  position: string;
  period: string;
  description: string;
  type: 'internship' | 'project' | 'award';
}

export interface Award {
  id: number;
  name: string;
  organization: string;
  year: string;
  level: 'national' | 'provincial' | 'university' | 'enterprise';
  description?: string;
}

export const experiences: Experience[] = [
  {
    id: 1,
    company: "美团-核心本地商业-美团平台-美团地图",
    position: "数据+策略产品经理",
    period: "2026.06 - 2026.09",
    description: "负责美团地图底商门前路数据质量治理与数据挖掘策略优化：梳理 AI 自动化链路、分析模型 badcase，推动自动化判断准确率由 85% 提升至 90%；搭建评估召回集，将挖掘策略准确率由 14% 提升至 30%",
    type: 'internship'
  },
  {
    id: 2,
    company: "中兴通讯-智能化一部",
    position: "AI产品经理",
    period: "2026.01 - 2026.02",
    description: "打造多 Agent 协作的 AI 代码生成中台：重构对话式引导与状态可视化交互、设计关键埋点驱动迭代，辅助代码生成效率提升约 20%、关键功能使用次数提升约 50%",
    type: 'internship'
  },
  {
    id: 3,
    company: "中国移动浙江公司 数智化部-数据产品研发部",
    position: "数据产品经理",
    period: "2025.07 - 2025.09",
    description: "基于 Coze 从 0 到 1 搭建 AI 广告投放工作流，清洗多源数据并构建品牌知识库提升 RAG 精度，帮助某女装品牌广告 CTR 提升 7%、CVR 提升 4.76%",
    type: 'internship'
  },
  {
    id: 4,
    company: "杭州金视线科技有限公司-研发部",
    position: "ToB 产品经理",
    period: "2024.07 - 2024.09",
    description: "主导虚拟仿真 3D 沉浸式教学 ToB 产品全链路：客户需求洞察、方案与评分模型设计、零代码平台开发交付及版本迭代，按期交付并通过客户验收",
    type: 'internship'
  },
  {
    id: 5,
    company: "校有局：校友社交与活动平台小程序",
    position: "产品经理 / 全栈开发 / 运营",
    period: "2025.10 - 至今",
    description: "从0到1完成信息架构与核心功能设计，落地认证、活动发布报名、精准推荐等模块，并完成云端部署与持续运营迭代",
    type: 'project'
  },
  {
    id: 6,
    company: "ima3.0设计方案：任务智能体与知识共创平台",
    position: "产品经理（课题作业）",
    period: "2026.02",
    description: "规划生成式Skills平台、三栏工作台与知识共创协作，形成高保真原型与商业化路径，获优秀评价",
    type: 'project'
  },
  {
    id: 7,
    company: "ima2.0 设计方案：基于知识库的下一代AI工作台设计",
    position: "产品经理（课题作业）",
    period: "2025.07 - 2025.08",
    description: "在AI工作台场景下完成平台级信息架构与关键流程设计，产出完整PRD与高保真原型",
    type: 'project'
  },
  {
    id: 8,
    company: "招商银行数字金融训练营：Z世代AI记账管账工具",
    position: "AI产品经理（参赛作品）",
    period: "2025.05",
    description: "提出“花喵”定位并设计语音/对话记账、智能分类与AI消费助手等体验，方案获AI产品赛道全国前50名",
    type: 'project'
  }
];

export const awards: Award[] = [
  {
    id: 1,
    name: "全国大学生机械工程创新创意大赛一等奖",
    organization: "国家级赛事",
    year: "2024",
    level: 'national'
  },
  {
    id: 2,
    name: "全国大学生数学竞赛省一等奖",
    organization: "省级赛事",
    year: "2025",
    level: 'provincial'
  },
  {
    id: 3,
    name: "全国大学生数学建模竞赛省二等奖",
    organization: "省级赛事",
    year: "2024",
    level: 'provincial'
  },
  {
    id: 4,
    name: "一等奖学金",
    organization: "校级",
    year: "2025",
    level: 'university'
  },
  {
    id: 5,
    name: "优秀学生",
    organization: "校级",
    year: "2024、2025",
    level: 'university'
  },
  {
    id: 6,
    name: "省级大创项目负责人（优秀结项项目）",
    organization: "省级大学生创新创业训练计划",
    year: "2024-2025",
    level: 'provincial'
  }
];
