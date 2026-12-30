import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Eye, EyeOff, Star, StarOff, Filter } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getAllProjects, deleteProject, updateProject } from '@portfolio/shared/firebase';
import type { Project } from '@portfolio/shared/types';
import toast from 'react-hot-toast';

const CATEGORIES = ['all', 'mobile', 'web', 'ai'] as const;

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filtered, setFiltered] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    const data = await getAllProjects();
    setProjects(data);
    setFiltered(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    let result = projects;
    if (category !== 'all') result = result.filter((p) => p.category === category);
    if (search) result = result.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));
    setFiltered(result);
  }, [search, category, projects]);

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      toast.success('Project deleted');
      load();
    } catch {
      toast.error('Failed to delete project');
    } finally {
      setDeleteConfirm(null);
    }
  };

  const togglePublished = async (project: Project) => {
    try {
      await updateProject(project.id, { isPublished: !project.isPublished });
      toast.success(project.isPublished ? 'Project unpublished' : 'Project published');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  const toggleFeatured = async (project: Project) => {
    try {
      await updateProject(project.id, { isFeatured: !project.isFeatured });
      toast.success('Updated');
      load();
    } catch {
      toast.error('Update failed');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Projects</h1>
          <p className="text-text-secondary text-sm mt-1">{projects.length} total projects</p>
        </div>
        <Link to="/projects/new">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white text-sm font-semibold rounded-xl shadow-glow-indigo"
          >
            <Plus size={16} />
            Add Project
          </motion.button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:border-accent-indigo transition-all text-sm"
          />
        </div>
        <div className="flex gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-2 text-sm font-medium rounded-xl transition-all capitalize ${
                category === cat
                  ? 'bg-accent-indigo text-white'
                  : 'bg-[#1a1a2e] text-text-secondary border border-[rgba(99,102,241,0.15)] hover:text-text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl overflow-hidden">
        {loading ? (
          <div className="space-y-0">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-white/5 animate-pulse border-b border-white/5" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-text-secondary">
            No projects found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[rgba(99,102,241,0.15)]">
                  {['Project', 'Category', 'Published', 'Featured', 'Order', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-text-secondary uppercase tracking-wider px-6 py-4">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((project, i) => (
                  <motion.tr
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-white/5 hover:bg-white/3 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {project.appIcon ? (
                          <img src={project.appIcon} alt={project.title} className="w-9 h-9 rounded-xl object-cover" loading="lazy" />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-indigo/30 to-accent-cyan/30 flex items-center justify-center text-accent-indigo text-sm font-bold">
                            {project.title[0]}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-text-primary">{project.title}</p>
                          <p className="text-xs text-text-muted truncate max-w-[200px]">{project.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-medium rounded-lg capitalize ${
                        project.category === 'mobile' ? 'bg-accent-indigo/20 text-accent-indigo' :
                        project.category === 'web' ? 'bg-accent-cyan/20 text-accent-cyan' :
                        'bg-accent-purple/20 text-accent-purple'
                      }`}>
                        {project.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => togglePublished(project)}
                        className={`p-2 rounded-lg transition-all ${
                          project.isPublished
                            ? 'text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20'
                            : 'text-text-muted bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        {project.isPublished ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleFeatured(project)}
                        className={`p-2 rounded-lg transition-all ${
                          project.isFeatured
                            ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20'
                            : 'text-text-muted bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        {project.isFeatured ? <Star size={15} fill="currentColor" /> : <StarOff size={15} />}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-text-secondary">{project.order}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => navigate(`/projects/edit/${project.id}`)}
                          className="p-2 rounded-lg text-text-secondary hover:text-accent-indigo hover:bg-accent-indigo/10 transition-all"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(project.id)}
                          className="p-2 rounded-lg text-text-secondary hover:text-red-400 hover:bg-red-400/10 transition-all"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#1a1a2e] border border-red-400/30 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
            >
              <h3 className="text-lg font-semibold text-text-primary mb-2">Delete Project?</h3>
              <p className="text-text-secondary text-sm mb-6">This action cannot be undone.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 bg-white/5 text-text-secondary rounded-xl hover:bg-white/10 transition-all text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirm)}
                  className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProjectsPage;
