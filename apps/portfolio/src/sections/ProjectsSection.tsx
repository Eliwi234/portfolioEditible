import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Github, ExternalLink, ShoppingBag, Star, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getPublishedProjects } from '@portfolio/shared/firebase';
import { DEFAULT_PROJECTS } from '@portfolio/shared';
import type { Project } from '@portfolio/shared/types';
import ImageWithShimmer from '../components/ImageWithShimmer';

type Filter = 'all' | 'mobile' | 'web' | 'ai';

const CATEGORY_COLORS: Record<string, string> = {
  mobile: 'bg-accent-indigo/20 text-accent-indigo',
  web:    'bg-accent-cyan/20 text-accent-cyan',
  ai:     'bg-accent-purple/20 text-accent-purple',
};

const ProjectCard: React.FC<{ project: Omit<Project, 'createdAt'>; index: number }> = ({ project, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.08, duration: 0.5 }}
    whileHover={{ y: -6 }}
    className={`glass-card-hover overflow-hidden group relative ${
      project.isFeatured ? 'ring-1 ring-accent-indigo/30' : ''
    }`}
  >
    {project.isFeatured && (
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 px-2 py-1 bg-accent-indigo rounded-lg text-white text-xs font-medium">
        <Star size={10} fill="currentColor" />
        Featured
      </div>
    )}

    {/* Icon area */}
    <div className="h-36 bg-gradient-to-br from-accent-indigo/10 via-accent-purple/5 to-accent-cyan/10 flex items-center justify-center relative overflow-hidden">
      {project.appIcon ? (
        <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-xl">
          <ImageWithShimmer src={project.appIcon} alt={project.title} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan flex items-center justify-center text-white text-2xl font-black shadow-xl">
          {project.title[0]}
        </div>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-3">
        {project.githubUrl && !project.hideGithubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} aria-label="GitHub"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all hover:scale-110">
            <Github size={18} />
          </a>
        )}
        {project.playStoreUrl && !project.hidePlayStoreUrl && (
          <a href={project.playStoreUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} aria-label="Play Store"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all hover:scale-110">
            <ShoppingBag size={18} />
          </a>
        )}
        {project.demoUrl && !project.hideDemoUrl && (
          <a href={project.demoUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} aria-label="Demo"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all hover:scale-110">
            <ExternalLink size={18} />
          </a>
        )}
      </div>
    </div>

    <div className="p-5">
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-bold text-text-primary group-hover:text-accent-indigo transition-colors">
          {project.title}
        </h3>
        <span className={`px-2 py-0.5 text-xs font-medium rounded-lg capitalize flex-shrink-0 ${CATEGORY_COLORS[project.category] ?? 'bg-white/10 text-text-muted'}`}>
          {project.category}
        </span>
      </div>
      <p className="text-sm text-text-secondary line-clamp-2 mb-3">{project.description}</p>
      <div className="flex flex-wrap gap-1.5">
        {project.techTags.slice(0, 3).map((tag) => (
          <span key={tag} className="tag-pill">{tag}</span>
        ))}
        {project.techTags.length > 3 && (
          <span className="tag-pill">+{project.techTags.length - 3}</span>
        )}
      </div>
    </div>
  </motion.div>
);

const ProjectsSection: React.FC = () => {
  const [projects, setProjects] = useState<Omit<Project, 'createdAt'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    getPublishedProjects()
      .then((data) => { setProjects(data.length ? data : DEFAULT_PROJECTS); setLoading(false); })
      .catch(() => { setProjects(DEFAULT_PROJECTS); setLoading(false); });
  }, []);

  // Derive available filters from actual data
  const availableCategories = Array.from(new Set(projects.map((p) => p.category))) as Filter[];
  const FILTERS: Filter[] = ['all', ...availableCategories.filter((c) => ['mobile', 'web', 'ai'].includes(c))];

  const filtered = filter === 'all' ? projects : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="py-24">
      <div className="section-container">
        {/* Header */}
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-accent-cyan text-sm font-mono">// what I've built</span>
          <h2 className="section-title mt-2">
            My <span className="gradient-text">Projects</span>
          </h2>
          <p className="text-text-secondary mt-3 max-w-xl mx-auto">
            A collection of apps and tools I've crafted with passion and precision
          </p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 size={32} className="text-accent-indigo animate-spin" />
          </div>
        ) : (
          <>
            {/* Filters */}
            {FILTERS.length > 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ delay: 0.2 }}
                className="flex justify-center gap-2 mb-10"
              >
                {FILTERS.map((f) => (
                  <motion.button
                    key={f}
                    onClick={() => setFilter(f)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`px-5 py-2.5 rounded-xl text-sm font-medium capitalize transition-all ${
                      filter === f
                        ? 'bg-gradient-to-r from-accent-indigo to-accent-cyan text-white shadow-glow-indigo'
                        : 'glass-card text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {f}
                  </motion.button>
                ))}
              </motion.div>
            )}

            {/* Grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={filter}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filtered.map((project, i) => (
                  <Link key={project.id} to={`/projects/${project.slug}`} className="block">
                    <ProjectCard project={project} index={i} />
                  </Link>
                ))}
              </motion.div>
            </AnimatePresence>

            {filtered.length === 0 && !loading && (
              <p className="text-center text-text-muted py-16">No projects found.</p>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
