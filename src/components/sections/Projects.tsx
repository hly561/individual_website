import { motion } from 'framer-motion';
import SectionTitle from '@/components/shared/SectionTitle';
import ProjectCard from '@/components/ui/ProjectCard';
import { projects } from '@/data/projects';

export default function Projects() {
  return (
    <section id="projects" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle 
          title="项目展示" 
          subtitle="从大厂实习到自主项目，展示我把 AI 能力落地到真实业务场景的实践成果"
          centered={true}
        />

        <div className="space-y-16">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
        
      </div>
    </section>
  );
}
