import { motion } from 'framer-motion';
import { Experience, Award } from '@/data/experience';

interface TimelineProps {
  experiences: Experience[];
  awards: Award[];
}

export default function Timeline({ experiences, awards }: TimelineProps) {
  const internships = experiences.filter(e => e.type === 'internship');
  const projects = experiences.filter(e => e.type === 'project');
  return (
    <div className="grid md:grid-cols-2 gap-12">
      {/* Experience Timeline */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-8">实习经历</h3>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          <div className="space-y-8">
            {internships.map((exp, index) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative flex items-start"
              >
                <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>
                <div className="ml-6">
                    <div className="bg-white rounded-lg shadow-md p-6">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-gray-900">{exp.position}</h4>
                        </div>
                        <span className="text-sm text-gray-500 whitespace-nowrap flex-none">{exp.period}</span>
                      </div>
                      <p className="text-primary font-medium mb-2">{exp.company}</p>
                      <p className="text-gray-600 text-sm">{exp.description}</p>
                    </div>
                  </div>
                </motion.div>
            ))}
          </div>
        </div>
        {projects.length > 0 && (
          <div className="mt-12">
            <h3 className="text-xl font-bold text-gray-900 mb-8">项目经历</h3>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              <div className="space-y-8">
                {projects.map((proj, index) => (
                  <motion.div
                    key={proj.id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="relative flex items-start"
                  >
                    <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                      {index + 1}
                    </div>
                    <div className="ml-6">
                      <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-start justify-between gap-4 mb-2">
                          <div className="min-w-0 flex-1">
                            <h4 className="font-semibold text-gray-900">{proj.company}</h4>
                          </div>
                          <span className="text-sm text-gray-500 whitespace-nowrap flex-none">{proj.period}</span>
                        </div>
                        <p className="text-primary font-medium mb-2">{proj.position}</p>
                        <p className="text-gray-600 text-sm">{proj.description}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Awards Section */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-8">奖项荣誉</h3>
        <div className="space-y-6">
          {awards.map((award, index) => (
            <motion.div
              key={award.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">{award.name}</h4>
                  <p className="text-primary font-medium">{award.organization}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-medium">
                    {getAwardLevelText(award.level)}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">{award.year}</p>
                </div>
              </div>
              {award.description && (
                <p className="text-gray-600 text-sm">{award.description}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getAwardLevelText(level: string): string {
  switch (level) {
    case 'national':
      return '国家级';
    case 'provincial':
      return '省级';
    case 'university':
      return '校级';
    case 'enterprise':
      return '企业级';
    default:
      return '其他';
  }
}
