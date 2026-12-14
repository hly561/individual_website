export interface Project {
  id: number;
  category: string;
  period: string;
  title: string;
  role: string;
  problem: string;
  responsibilities: string[];
  results: string[];
  tags: string[];
  imageUrl: string;
  detailsUrl?: string;
  detailsUrls?: string[];
  detailsNamedUrls?: { label: string; url: string }[];
  showPrdNote?: boolean;
}

export const projects: Project[] = [
  {
    id: 1,
    category: "数据+策略产品实习",
    period: "2026.06-2026.09",
    title: "美团地图 - 底商门前路数据质量治理与数据挖掘策略",
    role: "数据+策略产品经理",
    problem: "部分道路导航规划与骑手实走路线不符，影响配送计价与用户体验；现有数据挖掘策略召回率高但准确率低",
    responsibilities: [
      "梳理 AI 自动化处理全链路（骑行轨迹筛选→候选路段自动选图→多模态模型推理→多图投票），分析模型推理 badcase 并定位自动化链路瓶颈",
      "主导制定自动化无法判定 case 的人工作业规范，覆盖场景识别、判定逻辑与操作流程；设计人工数据标注体系，为后续模型训练积累数据",
      "主导搭建评估数据挖掘算法能力的测试基准：整合历史用户投诉、长期低热数据等五类问题 case，量化多模态大模型、小模型及自动化策略的召回率上限",
      "针对绕远轨迹挖掘策略准召失衡问题，分析 badcase 特征并设计分层抽样评估与数据过滤策略，平衡准召并验证漏召影响"
    ],
    results: [
      "AI 自动化判断准确率由 85% 提升至 90%",
      "挖掘策略准确率由 14% 提升至 30%，过滤数据漏召率仅 0.99%",
      "为多模态模型技术路线选型与新算法收益评估提供数据支撑"
    ],
    tags: ["数据质量治理", "多模态大模型", "策略评估", "召回集建设", "badcase 分析", "数据挖掘"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20map%20data%20quality%20governance%20dashboard%2C%20multimodal%20model%20badcase%20analysis%2C%20route%20data%20visualization%2C%20modern%20blue%20UI&image_size=landscape_16_9"
  },
  {
    id: 2,
    category: "AI产品实习",
    period: "2026.01-2026.02",
    title: "中兴通讯 - ZUI - 企业级前端代码生成AI中台",
    role: "AI产品经理（主导功能迭代与体验重构）",
    problem: "企业内部前端开发效率低、组件复用性差、AI生成代码不符合业务规范",
    responsibilities: [
      "负责 MVP 上线后的功能迭代，梳理信息架构、用户旅程与交互流程，快速提升核心功能使用率",
      "重构用户与 AI 的交互流程，通过对话式引导将多 Agent 执行状态转化为可视化流程图与自然语言输出",
      "将需求解析、组件匹配、代码生成等多Agent技术逻辑产品化为清晰PRD，并按场景设计具体 prompt",
      "设计关键埋点（功能使用频率、任务成功率、耗时等）并基于数据持续迭代优化",
      "调研Claude Code、Cursor、秒哒等，输出中长期产品演进路径，并主导面向 C 端用户的门户设计"
    ],
    results: [
      "上线后辅助用户代码生成效率提升约20%",
      "关键功能使用次数提升约50%，有效降低用户学习成本",
      "原型与迭代方案获研发团队采纳并完整落地"
    ],
    tags: ["多Agent协作", "对话式引导", "状态可视化", "数据埋点", "竞品分析", "墨刀"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Abstract%20tech%20AI%20platform%20interface%20with%20code%20generation%20elements%2C%20modern%20blue%20color%20scheme%2C%20clean%20minimalist%20design&image_size=landscape_16_9",
    detailsUrls: [
      "https://modao.cc/proto/F9Ey4A1Ut8w6r9mtZtW3GW/sharing?view_mode=read_only&screen=rbpV8Lke9OnWQ9uyE",
      "https://modao.cc/proto/wOB665bt8y1ssF2wKR30w/sharing?view_mode=read_only&screen=rbpV8RdCgG9mRroai",
      "https://modao.cc/proto/4rxsJrdLt936qudK9OYeHG/sharing?view_mode=read_only&screen=rbpV8hqvvtpfG8hvQ"
    ],
    showPrdNote: true
  },
  {
    id: 3,
    category: "数据产品实习",
    period: "2025.07-2025.09",
    title: "中国移动AI Agent广告投放工作流与行业洞察",
    role: "数据产品经理（行业研究/数据分析/AI 工作流设计）",
    problem: "广告投放精准度与转化率低，且数据资产未有效转化为可用策略",
    responsibilities: [
      "基于亿级上网行为数据开展微信小游戏行业研究，输出行业分析报告",
      "为外卖平台进行竞品用户行为分析，编写SQL构建多维指标体系",
      "基于Coze从0到1搭建广告投放Agent：输入品牌信息端到端自动生成高潜客群包并安全输出给客户",
      "进行多源数据清洗与知识库构建，使用大模型抽取品牌特征提升RAG精准度",
      "设计“品牌直达、相似品牌、泛化特征”三条挖掘路径与目标用户推荐排序逻辑，输出可按预算选择的客群列表"
    ],
    results: [
      "帮助某女装品牌广告点击率提升约7%",
      "转化率提升约4.76%",
      "形成可复用的端到端投放工作流方案"
    ],
    tags: ["AI Agent", "RAG", "Coze", "SQL", "数据分析", "用户画像"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Marketing%20AI%20agent%20workflow%20dashboard%2C%20user%20segments%20and%20analytics%20charts%2C%20modern%20blue%20UI&image_size=landscape_16_9",
    detailsNamedUrls: [
      { label: "微信小游戏行业分析报告", url: "/微信小游戏分析报告.pdf" },
      { label: "广告投放工作流", url: "/ad_workflow.svg" }
    ]
  },
  {
    id: 4,
    category: "ToB 产品实习",
    period: "2024.07-2024.09",
    title: "杭州金视线 - 虚拟仿真 3D 沉浸式教学产品",
    role: "ToB 产品经理（全链路负责人）",
    problem: "高校教学场景中理论知识与实操应用脱节、学生参与度低",
    responsibilities: [
      "深度访谈高校客户，拆解教学目标与核心知识图谱，输出关卡架构、3D 场景叙事脚本、角色交互逻辑、决策节点及评分模型方案",
      "基于公司零代码开发平台独立完成产品功能搭建与逻辑实现，将设计方案直接转化为可交付的交互式课程产品",
      "建立需求收集→优先级评估→开发排期→验收反馈的敏捷迭代闭环，持续响应客户需求并完成版本更新"
    ],
    results: [
      "按期交付产品并通过客户验收",
      "构建“情境代入→任务驱动→实时反馈→能力评估”的教学闭环",
      "沉淀快速学习陌生行业（供应链、工业制造、会计等）与 B 端客户沟通能力"
    ],
    tags: ["ToB 产品", "虚拟仿真", "零代码开发", "需求洞察", "敏捷迭代"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=3D%20immersive%20virtual%20simulation%20teaching%20platform%2C%20interactive%20courseware%20interface%2C%20modern%20clean%20UI&image_size=landscape_16_9"
  },
  {
    id: 5,
    category: "自主项目",
    period: "2025.10-至今",
    title: "校有局 - 校友社交与活动平台小程序",
    role: "产品经理 + 全栈开发 + 运营",
    problem: "校友活动信息分散、推荐“一刀切”匹配度低、组织者依赖个人关系传播、活动后连接中断，半熟人社交网络价值未被激活",
    responsibilities: [
      "深度调研会长/校友/在校生等多类用户，拆解四大核心痛点并将产品定位为半熟人校友社交平台",
      "从0到1主导信息架构与原型，设计认证、活动发布报名、智能推荐、小众兴趣找搭子等核心模块",
      "运用 AI Coding（Cursor/Trae）独立完成前端小程序与云端后端开发部署，搭建测试环境并完成上线",
      "建立种子用户群持续收集反馈，规划版本迭代、需求优先级与线下商户合作等商业化模式"
    ],
    results: [
      "小程序已正式上线并投入运营",
      "校内社媒推广获 2k+ 关注，与多个校内外社团达成合作",
      "获用户规模 10w+、覆盖 50+ 高校的“东北-深圳校友会联盟”正式预定使用"
    ],
    tags: ["微信小程序", "AI Coding", "全栈开发", "用户增长", "推荐", "产品运营"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Campus%20mobile%20app%20interface%20with%20activity%20matching%20features%2C%20modern%20UI%20design%2C%20youthful%20color%20scheme&image_size=landscape_16_9",
    detailsNamedUrls: [
      { label: "demo 及功能介绍", url: "/校有局项目汇报.pdf" },
      { label: "产品功能结构图", url: "/校友会小程序项目-功能结构图.pdf" },
      { label: "小程序链接", url: "#小程序://校有局/WP3QohTVxGk8yTb" }
    ]
  },
  {
    id: 6,
    category: "腾讯未来产品经理创造营课题",
    period: "2026.02",
    title: "ima3.0设计方案：任务智能体与知识共创平台",
    role: "产品经理（课题作业）",
    problem: "用户需求从“解答问题”向“赋能全程”跃迁，搜-读-写割裂，难在社交场景调用与共享知识库",
    responsibilities: [
      "分析300+条用户反馈与多类典型用户访谈，提炼核心痛点",
      "竞品研究NotebookLM/飞书/WPS/Get，明确差异化破局点",
      "策划三大核心：生成式Skills平台、沉浸式三栏工作台、知识共创协作平台",
      "完成高保真原型设计并阐述商业化路径"
    ],
    results: [
      "获得业务导师优秀评价",
      "入选“行家面对面”活动资格（1w+报名仅20+获选）"
    ],
    tags: ["任务智能体", "知识库", "协作", "原型设计", "产品策略"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=AI%20writing%20assistant%20interface%2C%20modern%20design%2C%20text%20editing%20tools%2C%20creative%20workspace&image_size=landscape_16_9",
    detailsUrl: "/ima3.0%20产品设计方案.pdf"
  },
  {
    id: 7,
    category: "腾讯未来产品经理创造营课题",
    period: "2025.07-2025.08",
    title: "ima2.0 设计方案：基于知识库的下一代AI工作台设计",
    role: "产品经理（课题作业）",
    problem: "在AI工作台场景下，用户面临知识管理分散、AI工具功能割裂以及跨场景协作流程不畅的问题，影响知识复用与深度创作的效率。",
    responsibilities: [
      "进行市场调研、竞品分析与深度用户访谈，梳理并定义学习、办公、社交三大核心场景下的用户需求与痛点。",
      "设计产品从工具升级为平台的整体信息架构、关键功能流程（如多模态内容处理、企业级权限管理、生态集成），并规划版本实施路线图。",
      "规划产品核心数据指标与反馈机制，并设计可行的ToB与ToC商业化路径。"
    ],
    results: [
      "产出包含完整产品需求描述、核心功能、高保真原型及长期商业模式的综合设计方案。",
      "方案在逻辑严谨性、场景洞察力及可行性方面获得业务导师认可。"
    ],
    tags: ["产品规划", "用户研究", "竞品分析", "原型设计", "PRD", "AI应用设计"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Product%20design%20document%20and%20wireframes%20for%20AI%20writing%20assistant%2C%20clean%20blue%20UI&image_size=landscape_16_9",
    detailsUrl: "/ima2.0 产品设计方案.pdf"
  },
  {
    id: 8,
    category: "竞赛",
    period: "2025.05",
    title: "招商银行数字金融训练营产品赛道（Z 世代 AI 记账工具）",
    role: "AI产品经理（参赛作品）",
    problem: "针对Z世代用户记账动力不足、分类不准确、难以获得个性化财务洞察的痛点，设计一款融合AI与游戏化的智能记账工具，提升年轻用户的财务管理体验与持续性。",
    responsibilities: [
      "提出“花喵——Z世代AI记账管账伙伴”产品定位，明确以“游戏化+AI Agent”为核心的目标用户画像与价值主张。",
      "设计语音/对话记账、智能分类（基于OCR与NLP）、记账管理与AI消费决策助手等关键产品体验。",
      "完成产品高保真原型设计，输出完整的产品设计方案、产品画布与新闻发布通稿。"
    ],
    results: [
      "形成完整、可落地的产品方案与可交互原型，涵盖市场分析、用户调研、功能架构、商业模式及推广策略。",
      "在招商银行数字金融训练营中脱颖而出，获得AI产品赛道全国前50名。"
    ],
    tags: ["金融科技", "AI助手（NLP/OCR）", "记账", "产品设计", "游戏化设计", "用户研究"],
    imageUrl: "https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Mobile%20finance%20AI%20assistant%20app%20for%20budgeting%20and%20spending%20insights%2C%20modern%20UI%20design&image_size=landscape_16_9",
    detailsUrl: "/记账工具产品设计方案.pdf"
  }
];
