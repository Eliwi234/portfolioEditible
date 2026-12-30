import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Loader2, Check } from 'lucide-react';
import { getSkills, addSkill, updateSkill, deleteSkill } from '@portfolio/shared/firebase';
import type { Skill, SkillCategory, SkillLevel } from '@portfolio/shared/types';
import Select from '../components/Select';
import toast from 'react-hot-toast';

const CATEGORIES: SkillCategory[] = ['Mobile', 'Web', 'Backend', 'Database', 'Languages', 'Tools', 'State Management', 'Architecture', 'APIs'];
const LEVELS: SkillLevel[] = ['Intermediate', 'Advanced', 'Expert'];

const LEVEL_COLORS: Record<SkillLevel, string> = {
  Intermediate: 'bg-yellow-400/20 text-yellow-400',
  Advanced: 'bg-accent-cyan/20 text-accent-cyan',
  Expert: 'bg-accent-indigo/20 text-accent-indigo',
};

const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('Web');
  const [modal, setModal] = useState<{ open: boolean; edit?: Skill }>({ open: false });
  const [form, setForm] = useState({ name: '', category: 'Web' as SkillCategory, level: 'Advanced' as SkillLevel, order: 0 });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setSkills(await getSkills());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openEdit = (skill: Skill) => {
    setForm({ name: skill.name, category: skill.category, level: skill.level, order: skill.order });
    setModal({ open: true, edit: skill });
  };

  const openAdd = () => {
    setForm({ name: '', category: activeCategory, level: 'Advanced', order: 0 });
    setModal({ open: true });
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      if (modal.edit) {
        await updateSkill(modal.edit.id, form);
        toast.success('Skill updated');
      } else {
        await addSkill(form);
        toast.success('Skill added');
      }
      load();
      setModal({ open: false });
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSkill(id);
      toast.success('Skill deleted');
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = skills.filter((s) => s.category === activeCategory);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Skills</h1>
          <p className="text-text-secondary text-sm mt-1">{skills.length} total skills</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white text-sm font-semibold rounded-xl shadow-glow-indigo"
        >
          <Plus size={16} /> Add Skill
        </motion.button>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-2 text-sm font-medium rounded-xl transition-all ${
              activeCategory === cat
                ? 'bg-accent-indigo text-white'
                : 'bg-[#1a1a2e] text-text-secondary border border-[rgba(99,102,241,0.15)] hover:text-text-primary'
            }`}
          >
            {cat}
            <span className="ml-1.5 text-xs opacity-70">
              ({skills.filter((s) => s.category === cat).length})
            </span>
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[...Array(6)].map((_, i) => <div key={i} className="h-12 bg-white/5 rounded-xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-text-secondary text-sm text-center py-8">No skills in this category</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((skill, i) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between p-3.5 bg-white/3 border border-white/5 rounded-xl hover:border-[rgba(99,102,241,0.2)] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-gradient-to-r from-accent-indigo to-accent-cyan rounded-full" />
                  <span className="text-sm font-medium text-text-primary font-mono">{skill.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-xs rounded-lg font-medium ${LEVEL_COLORS[skill.level]}`}>
                    {skill.level}
                  </span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(skill)} className="p-1.5 rounded-lg hover:text-accent-indigo hover:bg-accent-indigo/10 text-text-muted transition-all"><Pencil size={12} /></button>
                    <button onClick={() => setDeleteId(skill.id)} className="p-1.5 rounded-lg hover:text-red-400 hover:bg-red-400/10 text-text-muted transition-all"><Trash2 size={12} /></button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modal.open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={() => setModal({ open: false })}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.2)] rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-text-primary">{modal.edit ? 'Edit Skill' : 'Add Skill'}</h2>
                <button onClick={() => setModal({ open: false })} className="p-2 hover:bg-white/10 rounded-xl text-text-secondary transition-colors"><X size={18} /></button>
              </div>

              <div>
                <label className="label-field">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Flutter" />
              </div>

              <div>
                <label className="label-field">Category</label>
                <Select
                  value={form.category}
                  onChange={(v) => setForm({ ...form, category: v as SkillCategory })}
                  options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
              </div>

              <div>
                <label className="label-field">Level</label>
                <Select
                  value={form.level}
                  onChange={(v) => setForm({ ...form, level: v as SkillLevel })}
                  options={LEVELS.map((l) => ({ value: l, label: l }))}
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button onClick={() => setModal({ open: false })} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl text-sm transition-all">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white text-sm font-medium rounded-xl disabled:opacity-60">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-[#1a1a2e] border border-red-400/30 rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-lg font-semibold text-text-primary mb-2">Delete Skill?</h3>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 bg-white/5 text-text-secondary rounded-xl text-sm hover:bg-white/10">Cancel</button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SkillsPage;
