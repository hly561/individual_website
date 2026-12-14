import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import SkillCard from '@/components/ui/SkillCard';
import { skills, education } from '@/data/skills';

export default function About() {
  return (
    <section id="about" className="py-20 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle 
          title="关于我" 
          subtitle="以业务价值为导向的 FDE 实践：深入一线洞察问题，连接技术与场景，交付可落地的解决方案"
          centered={true}
        />

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left: Skills & Education */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            {/* Education Card */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">教育背景</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900">{education.school}</h4>
                    <p className="text-gray-600">{education.degree}</p>
                  </div>
                  <span className="text-sm text-gray-500">{education.period}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">GPA:</span>
                    <span className="ml-2 font-semibold text-primary">{education.gpa}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">排名:</span>
                    <span className="ml-2 font-semibold text-primary">{education.ranking}</span>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">核心课程</h5>
                  <div className="flex flex-wrap gap-2">
                    {education.courses.map((course, index) => (
                      <span
                        key={index}
                        className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {skills.map((skill, index) => (
                <SkillCard key={index} skill={skill} index={index} />
              ))}
            </div>
          </motion.div>

          {/* Right: Personal Statement */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">个人陈述</h3>
              <div className="space-y-6 text-gray-600 leading-relaxed">
                <p>
                  我深信技术的价值在于解决真实的业务问题。作为前沿部署工程师（FDE），我习惯深入客户与业务一线，先理解场景与痛点，再把复杂的技术能力转化为可落地、可交付的解决方案。在南方科技大学大数据管理与应用专业的学习中，我打下了数据与算法基础，也培养了对业务需求的敏锐洞察力。
                </p>
                <p>
                  在美团地图，我负责底商门前路的数据质量治理：梳理 AI 自动化处理全链路、分析多模态模型 badcase 并定位链路瓶颈，推动自动化判断准确率从 85% 提升到 90%；同时主导搭建评估召回集、优化数据挖掘策略，把挖掘准确率从 14% 提升到 30%。这让我体会到，FDE 的价值在于让模型能力真正跑通在业务链路上，并被数据验证。
                </p>
                <p>
                  在中兴通讯，我参与多 Agent 协作的 AI 代码生成中台建设，用对话式引导把 Agent 执行状态转译为可视化流程图与自然语言输出，并设计关键埋点驱动迭代，辅助代码生成效率提升约 20%。在中国移动，我基于 Coze 从 0 到 1 搭建广告投放 AI 工作流，构建品牌知识库提升 RAG 精度，帮助品牌广告 CTR 提升 7%、CVR 提升 4.76%。
                </p>
                <p>
                  我具备“技术 + 业务”的复合背景：懂算法原理，也懂用户需求；熟练使用 Python、SQL，理解 API、Context Engineering、Memory、Skill、MCP、Harness 等 Agent 工程概念，能快速用 AI Coding 工具搭出可交付的原型。在杭州金视线，我独立完成 ToB 虚拟仿真教学产品的需求洞察、方案设计、零代码开发交付与版本迭代；在「校有局」小程序中，我从 0 到 1 完成产品设计、全栈开发与运营，已获得用户规模 10w+ 的校友会联盟预定使用。
                </p>
                <p>
                  我希望以 FDE 的角色继续深耕，把最前沿的 AI 技术带到真实业务场景中，在“发现问题—设计方案—部署落地—持续迭代”的闭环里，交付可被验证的业务价值。
                </p>
              </div>
            </div>

            {/* Key Values */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">核心价值观</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">👥</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">用户至上</h4>
                  <p className="text-sm text-gray-600">始终以用户需求为出发点</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">💡</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">创新驱动</h4>
                  <p className="text-sm text-gray-600">用创新思维解决复杂问题</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">📈</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">数据驱动</h4>
                  <p className="text-sm text-gray-600">用数据指导产品决策</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">🤝</span>
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-2">协作共赢</h4>
                  <p className="text-sm text-gray-600">与团队共同成长</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
