import { motion } from 'framer-motion';
import { useState } from 'react';
import { Project } from '@/data/projects';
import Button from './Button';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export default function ProjectCard({ project, index }: ProjectCardProps) {
  const [showLinks, setShowLinks] = useState(false);
  const [showMpModal, setShowMpModal] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const handleMpLink = (link: string) => {
    setShowMpModal(link);
    setCopied(false);
    if (navigator.clipboard && link) {
      navigator.clipboard.writeText(link).catch(() => {});
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
    >
      <div className="p-8">
        {/* Project Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium">
              {project.category}
            </span>
            <span className="text-gray-500 text-sm">{project.period}</span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            {project.title}
          </h3>
          <p className="text-gray-600 font-medium">{project.role}</p>
        </div>

        {/* Content Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: Text Content */}
          <div className="space-y-6">
            {/* Problem Statement */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">项目背景</h4>
              <p className="text-gray-600">{project.problem}</p>
            </div>

            {/* Responsibilities */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">主要职责</h4>
              <ul className="space-y-2">
                {project.responsibilities.map((responsibility, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="text-primary leading-none">•</span>
                    <span className="text-gray-600 text-sm">{responsibility}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Key Results */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">核心成果</h4>
              <div className="space-y-2">
                {project.results.map((result, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-green-500">✓</span>
                    <span className="text-gray-700 font-medium text-sm">{result}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Tags */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">技术标签</h4>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Visual Content */}
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg bg-gray-100">
              <img
                src={project.imageUrl}
                alt={project.title}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            
            {project.detailsNamedUrls && project.detailsNamedUrls.length > 0 ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setShowLinks((v) => !v)}
                >
                  查看项目详情
                </Button>
                {showLinks && (
                  <div className="mt-2 p-4 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="space-y-2">
                      {project.detailsNamedUrls.map((item, idx) => {
                        const isMiniProgram = item.url.startsWith('#小程序://');
                        const isImage = /\.(png|jpe?g|svg|webp|gif)$/i.test(item.url);
                        return isMiniProgram ? (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleMpLink(item.url)}
                            className="block text-left text-primary hover:underline text-sm"
                          >
                            {item.label}
                          </button>
                        ) : isImage ? (
                          <a
                            key={idx}
                            href={`/image-viewer.html?src=${encodeURIComponent(item.url)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-primary hover:underline text-sm"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <a
                            key={idx}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-primary hover:underline text-sm"
                          >
                            {item.label}
                          </a>
                        );
                      })}
                    </div>
                    {project.showPrdNote && (
                      <p className="text-xs text-gray-500 mt-3">
                        prd 文档因公司信息安全规定，不便展示
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : project.detailsUrls && project.detailsUrls.length > 0 ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => setShowLinks((v) => !v)}
                >
                  查看项目详情
                </Button>
                {showLinks && (
                  <div className="mt-2 p-4 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="space-y-2">
                      {project.detailsUrls.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-primary hover:underline text-sm"
                        >
                          原型链接{idx + 1}
                        </a>
                      ))}
                    </div>
                    {project.showPrdNote && (
                      <p className="text-xs text-gray-500 mt-3">
                        prd 文档因公司信息安全规定，不便展示
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              project.detailsUrl && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => window.open(project.detailsUrl as string, '_blank')}
                >
                  查看项目详情
                </Button>
              )
            )}
          </div>
        </div>
      </div>
      {showMpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg p-6 max-w-sm w-[90%] text-center">
            <div className="text-gray-900 font-semibold mb-2">复制到微信打开</div>
            <div className="text-xs text-gray-500 mb-4 break-all">{showMpModal}</div>
            <div className="flex items-center justify-center gap-3">
              <Button
                size="sm"
                onClick={() => {
                  if (showMpModal) {
                    navigator.clipboard?.writeText(showMpModal).then(() => setCopied(true)).catch(() => setCopied(true));
                  }
                }}
              >
                {copied ? '已复制' : '复制'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowMpModal(null)}>
                我知道了
              </Button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
