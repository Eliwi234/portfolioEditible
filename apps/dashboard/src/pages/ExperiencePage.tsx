import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, X, Loader2, Check } from 'lucide-react';
import { getExperiences, addExperience, updateExperience, deleteExperience } from '@portfolio/shared/firebase';
import type { Experience } from '@portfolio/shared/types';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Select from '../components/Select';
import toast from 'react-hot-toast';

const schema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  type: z.enum(['fulltime', 'freelance', 'internship', 'volunteer']),
  startDate: z.string().min(1),
  endDate: z.string().optional(),
  description: z.array(z.object({ text: z.string() })),
  techUsed: z.array(z.string()),
  order: z.number().int().min(0),
});

type FormData = z.infer<typeof schema>;

const ExperienceModal: React.FC<{
  initial?: Experience;
  onClose: () => void;
  onSaved: () => void;
}> = ({ initial, onClose, onSaved }) => {
  const [tagInput, setTagInput] = useState('');
  const { register, handleSubmit, control, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initial
      ? {
          company: initial.company,
          role: initial.role,
          type: initial.type,
          startDate: initial.startDate,
          endDate: initial.endDate ?? '',
          description: initial.description.map((d) => ({ text: d })),
          techUsed: initial.techUsed,
          order: initial.order,
        }
      : {
          company: '',
          role: '',
          type: 'fulltime',
          startDate: '',
          endDate: '',
          description: [{ text: '' }],
          techUsed: [],
          order: 0,
        },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'description' });
  const techUsed = watch('techUsed');

  const addTag = () => {
    if (tagInput.trim()) {
      setValue('techUsed', [...techUsed, tagInput.trim()]);
      setTagInput('');
    }
  };

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      description: data.description.map((d) => d.text).filter(Boolean),
    };
    try {
      if (initial) {
        await updateExperience(initial.id, payload);
        toast.success('Experience updated');
      } else {
        await addExperience(payload);
        toast.success('Experience added');
      }
      onSaved();
      onClose();
    } catch {
      toast.error('Failed to save');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.2)] rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-text-primary">
            {initial ? 'Edit Experience' : 'Add Experience'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl text-text-secondary transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label-field">Company *</label>
              <input {...register('company')} className="input-field" placeholder="Smart System Solutions" />
              {errors.company && <p className="text-red-400 text-xs mt-1">{errors.company.message}</p>}
            </div>
            <div>
              <label className="label-field">Role *</label>
              <input {...register('role')} className="input-field" placeholder="Flutter Developer" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-field">Type</label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={field.onChange}
                    options={[
                      { value: 'fulltime',   label: 'Full-time' },
                      { value: 'freelance',  label: 'Freelance' },
                      { value: 'internship', label: 'Internship' },
                      { value: 'volunteer',  label: 'Volunteer' },
                    ]}
                  />
                )}
              />
            </div>
            <div>
              <label className="label-field">Start Date</label>
              <input {...register('startDate')} className="input-field" placeholder="2022" />
            </div>
            <div>
              <label className="label-field">End Date</label>
              <input {...register('endDate')} className="input-field" placeholder="Present" />
            </div>
          </div>

          <div>
            <label className="label-field">Description Bullets</label>
            {fields.map((field, i) => (
              <div key={field.id} className="flex gap-2 mb-2">
                <input {...register(`description.${i}.text`)} className="input-field flex-1 text-sm" placeholder="Bullet point..." />
                <button type="button" onClick={() => remove(i)} className="p-2 hover:text-red-400 text-text-muted transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))}
            <button type="button" onClick={() => append({ text: '' })} className="text-xs text-accent-indigo hover:text-accent-cyan flex items-center gap-1 transition-colors mt-1">
              <Plus size={12} /> Add bullet
            </button>
          </div>

          <div>
            <label className="label-field">Tech Used</label>
            <div className="flex gap-2 mb-2">
              <input value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); }}} className="input-field flex-1 text-sm" placeholder="React, Firebase..." />
              <button type="button" onClick={addTag} className="px-3 bg-accent-indigo text-white rounded-xl hover:opacity-90 transition"><Plus size={14} /></button>
            </div>
            <div className="flex flex-wrap gap-2">
              {techUsed.map((t) => (
                <span key={t} className="flex items-center gap-1 px-2.5 py-1 bg-accent-indigo/20 text-accent-indigo rounded-lg text-xs font-mono">
                  {t}
                  <button type="button" onClick={() => setValue('techUsed', techUsed.filter((x) => x !== t))}><X size={10} /></button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl text-sm transition-all">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white text-sm font-medium rounded-xl disabled:opacity-60">
              {isSubmitting ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              Save
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

const ExperiencePage: React.FC = () => {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; edit?: Experience }>({ open: false });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setExperiences(await getExperiences());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteExperience(id);
      toast.success('Experience deleted');
      load();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Experience</h1>
          <p className="text-text-secondary text-sm mt-1">{experiences.length} entries</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setModal({ open: true })}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white text-sm font-semibold rounded-xl shadow-glow-indigo"
        >
          <Plus size={16} /> Add Experience
        </motion.button>
      </div>

      {loading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-[#1a1a2e] rounded-2xl animate-pulse" />)}</div>
      ) : (
        <div className="space-y-4">
          {experiences.map((exp, i) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 hover:border-[rgba(99,102,241,0.3)] transition-all group"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-base font-semibold text-text-primary">{exp.role}</h3>
                    <span className={`px-2 py-0.5 text-xs rounded-lg font-medium ${
                      exp.type === 'fulltime' ? 'bg-accent-cyan/20 text-accent-cyan' :
                      exp.type === 'freelance' ? 'bg-accent-indigo/20 text-accent-indigo' :
                      'bg-accent-purple/20 text-accent-purple'
                    }`}>
                      {exp.type}
                    </span>
                  </div>
                  <p className="text-text-secondary text-sm">{exp.company} · {exp.startDate} – {exp.endDate ?? 'Present'}</p>
                  <ul className="mt-3 space-y-1">
                    {exp.description.slice(0, 2).map((d, j) => (
                      <li key={j} className="text-xs text-text-secondary flex items-start gap-2">
                        <span className="text-accent-indigo mt-1">▸</span>{d}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {exp.techUsed.map((t) => (
                      <span key={t} className="px-2 py-0.5 text-xs bg-white/5 text-text-muted rounded-lg font-mono">{t}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ml-4">
                  <button onClick={() => setModal({ open: true, edit: exp })} className="p-2 rounded-lg text-text-secondary hover:text-accent-indigo hover:bg-accent-indigo/10 transition-all"><Pencil size={15} /></button>
                  <button onClick={() => setDeleteId(exp.id)} className="p-2 rounded-lg text-text-secondary hover:text-red-400 hover:bg-red-400/10 transition-all"><Trash2 size={15} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {modal.open && (
          <ExperienceModal
            initial={modal.edit}
            onClose={() => setModal({ open: false })}
            onSaved={load}
          />
        )}
        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-[#1a1a2e] border border-red-400/30 rounded-2xl p-6 max-w-sm w-full">
              <h3 className="text-lg font-semibold text-text-primary mb-2">Delete Experience?</h3>
              <p className="text-text-secondary text-sm mb-6">This cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 bg-white/5 text-text-secondary rounded-xl text-sm hover:bg-white/10 transition-all">Cancel</button>
                <button onClick={() => handleDelete(deleteId)} className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-all">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExperiencePage;
