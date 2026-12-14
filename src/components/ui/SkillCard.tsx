import { motion } from 'framer-motion';
import { Skill } from '@/data/skills';

interface SkillCardProps {
  skill: Skill;
  index: number;
}

export default function SkillCard({ skill, index }: SkillCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 group"
    >
      <div className="flex items-center mb-4">
        <span className="text-2xl mr-3">{skill.icon}</span>
        <h3 className="text-lg font-semibold text-gray-900">{skill.category}</h3>
      </div>
      
      <div className="space-y-2">
        {skill.items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center text-gray-600 text-sm group-hover:text-gray-800 transition-colors"
          >
            <span className="w-2 h-2 bg-primary rounded-full mr-3 flex-shrink-0"></span>
            {item}
          </div>
        ))}
      </div>
    </motion.div>
  );
}