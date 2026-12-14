import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import Timeline from '@/components/ui/Timeline';
import { experiences, awards } from '@/data/experience';

export default function Experience() {
  return (
    <section id="experience" className="py-20 bg-gradient-to-br from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle 
          title="经历荣誉" 
          subtitle="从实习经历到获奖荣誉，记录我的成长轨迹"
          centered={true}
        />

        <Timeline experiences={experiences} awards={awards} />

        {/* Quote */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 text-center"
        >
          <blockquote className="text-xl italic text-gray-600 max-w-3xl mx-auto">
            "优秀的前沿部署工程师不仅要懂技术、懂业务，更要有把方案真正部署落地、并持续迭代出价值的执行力。"
          </blockquote>
          <cite className="block mt-4 text-gray-500">—— 我的工作理念</cite>
        </motion.div>
      </div>
    </section>
  );
}
