export interface Skill {
  category: string;
  items: string[];
  icon: string;
}

export const skills: Skill[] = [
  {
    category: "产品能力",
    items: ["用户研究", "PRD", "原型设计", "需求分析", "新手引导", "竞品分析", "用户旅程", "数据埋点"],
    icon: "📊"
  },
  {
    category: "技术理解",
    items: ["Python", "SQL", "AI概念", "机器学习", "RAG", "多Agent", "数据建模"],
    icon: "💻"
  },
  {
    category: "工具掌握",
    items: ["Figma", "墨刀", "Axure", "XMind", "SPSS", "Excel", "Stata", "Coze"],
    icon: "🛠️"
  },
  {
    category: "软技能",
    items: ["跨部门协作", "项目管理", "演示汇报", "沟通组织", "结果导向", "内容运营"],
    icon: "🤝"
  }
];

export const education = {
  school: "南方科技大学",
  degree: "大数据管理与应用",
  gpa: "3.93/4.00",
  ranking: "专业排名第一",
  courses: [
    "数据管理与数据库(100分)",
    "Python程序设计(99分)",
    "数据分析与数据挖掘(96分)",
    "深度学习",
    "数据结构与算法"
  ],
  period: ""
};
