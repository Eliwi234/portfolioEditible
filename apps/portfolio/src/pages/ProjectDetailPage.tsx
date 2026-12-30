import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Github, ShoppingBag, ExternalLink, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { getProjectBySlug, getPublishedProjects } from '@portfolio/shared/firebase';
import { DEFAULT_PROJECTS } from '@portfolio/shared';
import type { Project } from '@portfolio/shared/types';
import ImageWithShimmer from '../components/ImageWithShimmer';

const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Partial<Project> | null>(null);
  const [related, setRelated] = useState<Partial<Project>[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (!slug) return;
      try {
        const p = await getProjectBySlug(slug);
        const fallback = DEFAULT_PROJECTS.find((item) => item.slug === slug) ?? null;
        const current = p ?? fallback;
        if (current) {
          setProject(current);
          const all = await getPublishedProjects().catch(() => DEFAULT_PROJECTS);
          const source = all.length ? all : DEFAULT_PROJECTS;
          setRelated(source.filter((r) => r.id !== current.id && r.category === current.category).slice(0, 3));
        } else {
          setProject(null);
        }
      } catch {
        const fallback = DEFAULT_PROJECTS.find((item) => item.slug === slug) ?? null;
        setProject(fallback);
        if (fallback) {
          setRelated(DEFAULT_PROJECTS.filter((r) => r.id !== fallback.id && r.category === fallback.category).slice(0, 3));
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-accent-indigo border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-bg-primary flex flex-col items-center justify-center gap-4">
        <p className="text-text-secondary text-xl">Project not found</p>
        <button onClick={() => navigate('/')} className="btn-primary">Go Home</button>
      </div>
    );
  }

  const screenshots = project.screenshots ?? [];

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Hero */}
      <div className="relative pt-20 pb-16 bg-gradient-to-b from-accent-indigo/10 to-transparent">
        <div className="section-container">
          <motion.button
            onClick={() => navigate(-1)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileHover={{ x: -4 }}
            className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-8 transition-colors"
          >
            <ArrowLeft size={18} />
            Back
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="flex items-start gap-6 mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan flex items-center justify-center text-white text-3xl font-black flex-shrink-0">
                {project.appIcon ? (
                  <img src={project.appIcon} alt={project.title} className="w-full h-full rounded-2xl object-cover" />
                ) : (
                  project.title?.[0]
                )}
              </div>
              <div>
                <span className={`px-3 py-1 text-xs font-medium rounded-lg capitalize mb-3 inline-block ${
                  project.category === 'mobile' ? 'bg-accent-indigo/20 text-accent-indigo' :
                  project.category === 'web' ? 'bg-accent-cyan/20 text-accent-cyan' :
                  'bg-accent-purple/20 text-accent-purple'
                }`}>
                  {project.category}
                </span>
                <h1 className="text-4xl sm:text-5xl font-black text-text-primary">{project.title}</h1>
                <p className="text-text-secondary mt-2 text-lg">{project.description}</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3">
              {project.githubUrl && !project.hideGithubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn-outline">
                  <Github size={16} />
                  View Code
                </a>
              )}
              {project.playStoreUrl && !project.hidePlayStoreUrl && (
                <a href={project.playStoreUrl} target="_blank" rel="noreferrer" className="btn-primary">
                  <ShoppingBag size={16} />
                  Play Store
                </a>
              )}
              {project.demoUrl && !project.hideDemoUrl && (
                <a href={project.demoUrl} target="_blank" rel="noreferrer" className="btn-outline">
                  <ExternalLink size={16} />
                  Live Demo
                </a>
              )}
              {project.apkUrl && !project.hideApkUrl && (
                <a href={project.apkUrl} target="_blank" rel="noreferrer" className="btn-primary bg-gradient-to-r from-green-500 to-emerald-600 shadow-emerald-500/30 hover:shadow-emerald-500/50">
                  <Download size={16} />
                  Download APK
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="section-container py-12 space-y-12">
        {/* Screenshots */}
        {screenshots.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-bold text-text-primary mb-6">Screenshots</h2>

            {/* Main viewer */}
            <div className="relative">
              <div className="w-full max-h-[520px] aspect-[9/19.5] sm:aspect-auto sm:h-[480px] rounded-2xl overflow-hidden glass-card">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={imgIdx}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.25 }}
                    className="w-full h-full"
                  >
                    <ImageWithShimmer
                      src={screenshots[imgIdx]}
                      alt={`Screenshot ${imgIdx + 1} of ${screenshots.length}`}
                      className="w-full h-full object-contain"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Prev / Next arrows */}
              {screenshots.length > 1 && (
                <>
                  <button
                    onClick={() => setImgIdx((i) => (i - 1 + screenshots.length) % screenshots.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/60 hover:bg-black/80 backdrop-blur-sm rounded-xl text-white transition-all hover:scale-110"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    onClick={() => setImgIdx((i) => (i + 1) % screenshots.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 bg-black/60 hover:bg-black/80 backdrop-blur-sm rounded-xl text-white transition-all hover:scale-110"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {screenshots.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-none">
                {screenshots.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setImgIdx(i)}
                    className={`relative flex-shrink-0 w-16 h-28 sm:w-20 sm:h-36 rounded-xl overflow-hidden transition-all ${
                      i === imgIdx
                        ? 'ring-2 ring-accent-indigo scale-105'
                        : 'opacity-50 hover:opacity-80'
                    }`}
                  >
                    <ImageWithShimmer
                      src={url}
                      alt={`Thumb ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Dot indicators */}
            <div className="flex justify-center gap-1.5 mt-3">
              {screenshots.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === imgIdx
                      ? 'bg-accent-indigo w-6 h-2'
                      : 'bg-white/20 w-2 h-2 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* Description */}
        {project.longDescription && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-text-primary mb-4">About this project</h2>
            <div className="glass-card p-6">
              <p className="text-text-secondary leading-relaxed">{project.longDescription}</p>
            </div>
          </motion.div>
        )}

        {/* Tech Stack */}
        {project.techTags && project.techTags.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-bold text-text-primary mb-4">Tech Stack</h2>
            <div className="flex flex-wrap gap-3">
              {project.techTags.map((tag, i) => (
                <motion.span
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="px-4 py-2 glass-card border border-accent-indigo/20 text-accent-indigo font-mono text-sm"
                >
                  {tag}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Related Projects */}
        {related.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-2xl font-bold text-text-primary mb-6">Related Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link key={r.id} to={`/projects/${r.slug}`} className="glass-card-hover p-5 block">
                  <h3 className="font-bold text-text-primary mb-1">{r.title}</h3>
                  <p className="text-sm text-text-secondary line-clamp-2">{r.description}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetailPage;
