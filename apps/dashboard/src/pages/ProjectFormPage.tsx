import React, { useEffect, useRef, useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, X, Upload, Loader2, GripVertical } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { addProject, updateProject, getAllProjects } from '@portfolio/shared/firebase';
import { uploadFile } from '@portfolio/shared/firebase';
import type { Project, ProjectCategory } from '@portfolio/shared/types';
import Select from '../components/Select';
import toast from 'react-hot-toast';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Only lowercase, numbers, hyphens'),
  category: z.enum(['mobile', 'web', 'ai']),
  description: z.string().min(1).max(150, 'Max 150 chars'),
  longDescription: z.string().optional(),
  techTags: z.array(z.string()).min(1, 'Add at least one tech tag'),
  githubUrl: z.string().url().optional().or(z.literal('')),
  playStoreUrl: z.string().url().optional().or(z.literal('')),
  demoUrl: z.string().url().optional().or(z.literal('')),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  order: z.number().int().min(0),
  screenshots: z.array(z.string()),
  appIcon: z.string().optional(),
  apkUrl: z.string().url().optional().or(z.literal('')),
  hideGithubUrl: z.boolean().optional(),
  hidePlayStoreUrl: z.boolean().optional(),
  hideDemoUrl: z.boolean().optional(),
  hideApkUrl: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

// ── Sortable screenshot card ──────────────────────────────────────────────────
const SortableScreenshot: React.FC<{ id: string; url: string; onRemove: () => void }> = ({ id, url, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex:  isDragging ? 50 : undefined,
  };
  return (
    <div ref={setNodeRef} style={style} className="relative group aspect-[9/16]">
      <img src={url} alt="screenshot" className="w-full h-full object-cover rounded-xl" loading="lazy" />
      {/* Drag handle */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="absolute top-1.5 left-1.5 p-1 bg-black/60 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={14} />
      </button>
      {/* Delete */}
      <button
        type="button"
        onClick={onRemove}
        className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <X size={12} className="text-white" />
      </button>
      {/* Drag overlay hint */}
      {isDragging && (
        <div className="absolute inset-0 rounded-xl border-2 border-accent-indigo/60 bg-accent-indigo/10" />
      )}
    </div>
  );
};

const ProjectFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [tagInput, setTagInput] = useState('');
  const [iconUploading, setIconUploading] = useState(false);
  const [screenshotUploading, setScreenshotUploading] = useState(false);
  const [apkUploading, setApkUploading] = useState(false);
  const iconRef = useRef<HTMLInputElement>(null);
  const screenshotRef = useRef<HTMLInputElement>(null);
  const apkRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      slug: '',
      category: 'mobile',
      description: '',
      techTags: [],
      isPublished: false,
      isFeatured: false,
      order: 0,
      screenshots: [],
      appIcon: '',
      apkUrl: '',
      hideGithubUrl: false,
      hidePlayStoreUrl: false,
      hideDemoUrl: false,
      hideApkUrl: false,
    },
  });

  const { fields: screenshotFields, append: addScreenshot, remove: removeScreenshot } = useFieldArray({
    control,
    name: 'screenshots' as never,
  });

  // DnD sensors
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const current = screenshots ?? [];
    const oldIdx = current.findIndex((_, i) => String(i) === active.id);
    const newIdx = current.findIndex((_, i) => String(i) === over.id);
    if (oldIdx !== -1 && newIdx !== -1) {
      setValue('screenshots', arrayMove(current, oldIdx, newIdx));
    }
  };

  const titleValue = watch('title');
  const techTags = watch('techTags');
  const screenshots = watch('screenshots');
  const appIcon = watch('appIcon');
  const apkUrl = watch('apkUrl');
  const descLength = watch('description')?.length ?? 0;

  // Auto-slug from title
  useEffect(() => {
    if (!isEdit) {
      setValue('slug', titleValue.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''));
    }
  }, [titleValue, isEdit, setValue]);

  // Load existing project for edit
  useEffect(() => {
    if (isEdit && id) {
      getAllProjects().then((projects) => {
        const p = projects.find((proj) => proj.id === id);
        if (p) {
          reset({
            title: p.title,
            slug: p.slug,
            category: p.category,
            description: p.description,
            longDescription: p.longDescription ?? '',
            techTags: p.techTags,
            githubUrl: p.githubUrl ?? '',
            playStoreUrl: p.playStoreUrl ?? '',
            demoUrl: p.demoUrl ?? '',
            isPublished: p.isPublished,
            isFeatured: p.isFeatured,
            order: p.order,
            screenshots: p.screenshots,
            appIcon: p.appIcon ?? '',
            apkUrl: p.apkUrl ?? '',
            hideGithubUrl: p.hideGithubUrl ?? false,
            hidePlayStoreUrl: p.hidePlayStoreUrl ?? false,
            hideDemoUrl: p.hideDemoUrl ?? false,
            hideApkUrl: p.hideApkUrl ?? false,
          });
        }
      });
    }
  }, [id, isEdit, reset]);

  const addTag = () => {
    if (tagInput.trim() && !techTags.includes(tagInput.trim())) {
      setValue('techTags', [...techTags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setValue('techTags', techTags.filter((t) => t !== tag));
  };

  const handleIconUpload = async (file: File) => {
    setIconUploading(true);
    try {
      const url = await uploadFile(`projects/icons/${Date.now()}_${file.name}`, file);
      setValue('appIcon', url);
      toast.success('Icon uploaded');
    } catch {
      toast.error('Icon upload failed');
    } finally {
      setIconUploading(false);
    }
  };

  const handleApkUpload = async (file: File) => {
    setApkUploading(true);
    try {
      const url = await uploadFile(`projects/apk/${Date.now()}_${file.name}`, file);
      setValue('apkUrl', url);
      toast.success('APK uploaded');
    } catch {
      toast.error('APK upload failed');
    } finally {
      setApkUploading(false);
    }
  };

  const handleScreenshotUpload = async (files: FileList) => {
    setScreenshotUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadFile(`projects/screenshots/${Date.now()}_${file.name}`, file);
        urls.push(url);
      }
      const current = screenshots ?? [];
      setValue('screenshots', [...current, ...urls]);
      toast.success(`${urls.length} screenshot(s) uploaded`);
    } catch {
      toast.error('Screenshot upload failed');
    } finally {
      setScreenshotUploading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (isEdit && id) {
        await updateProject(id, data as Partial<Project>);
        toast.success('Project updated!');
      } else {
        await addProject(data as Omit<Project, 'id' | 'createdAt'>);
        toast.success('Project created!');
      }
      navigate('/projects');
    } catch {
      toast.error('Failed to save project');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/projects')}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-text-secondary transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            {isEdit ? 'Edit Project' : 'New Project'}
          </h1>
          <p className="text-text-secondary text-sm mt-0.5">Fill in the project details below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-text-primary">Basic Info</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Title *</label>
              <input {...register('title')} placeholder="CelloShall" className="input-field" />
              {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Slug *</label>
              <input {...register('slug')} placeholder="cello-shall" className="input-field font-mono text-sm" />
              {errors.slug && <p className="text-red-400 text-xs mt-1">{errors.slug.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Category *</label>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(v) => field.onChange(v as ProjectCategory)}
                    options={[
                      { value: 'mobile', label: 'Mobile' },
                      { value: 'web',    label: 'Web' },
                      { value: 'ai',     label: 'AI' },
                    ]}
                  />
                )}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Order</label>
              <input {...register('order', { valueAsNumber: true })} type="number" min="0" className="input-field" />
            </div>
            <div className="flex flex-col gap-3 pt-6">
              <Controller
                control={control}
                name="isPublished"
                render={({ field }) => (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => field.onChange(!field.value)}
                      className={`w-10 h-5 rounded-full transition-colors relative ${field.value ? 'bg-accent-indigo' : 'bg-white/20'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${field.value ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                    <span className="text-sm text-text-secondary">Published</span>
                  </label>
                )}
              />
              <Controller
                control={control}
                name="isFeatured"
                render={({ field }) => (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <div
                      onClick={() => field.onChange(!field.value)}
                      className={`w-10 h-5 rounded-full transition-colors relative ${field.value ? 'bg-yellow-400' : 'bg-white/20'}`}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${field.value ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                    <span className="text-sm text-text-secondary">Featured</span>
                  </label>
                )}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">
              Short Description * <span className="text-text-muted">({descLength}/150)</span>
            </label>
            <textarea {...register('description')} rows={2} placeholder="Brief description..." className="input-field resize-none" />
            {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Long Description</label>
            <textarea {...register('longDescription')} rows={5} placeholder="Detailed description..." className="input-field resize-y" />
          </div>
        </div>

        {/* Tech Tags */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-text-primary">Tech Tags</h2>
          <div className="flex gap-2">
            <input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); }}}
              placeholder="Flutter, Firebase... press Enter"
              className="input-field flex-1"
            />
            <button type="button" onClick={addTag} className="px-4 py-2 bg-accent-indigo text-white rounded-xl text-sm hover:opacity-90 transition">
              <Plus size={16} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {techTags.map((tag) => (
              <span key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-indigo/20 text-accent-indigo border border-accent-indigo/30 rounded-lg text-sm font-mono">
                {tag}
                <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-400 transition-colors">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          {errors.techTags && <p className="text-red-400 text-xs">{errors.techTags.message}</p>}
        </div>

        {/* Links */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-text-primary">Links</h2>
          {[
            { name: 'githubUrl', hideName: 'hideGithubUrl', label: 'GitHub URL' },
            { name: 'playStoreUrl', hideName: 'hidePlayStoreUrl', label: 'Play Store URL' },
            { name: 'demoUrl', hideName: 'hideDemoUrl', label: 'Demo URL' },
          ].map(({ name, hideName, label }) => (
            <div key={name}>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-text-secondary">{label}</label>
                <Controller
                  control={control}
                  name={hideName as keyof FormData}
                  render={({ field }) => (
                    <label className="flex items-center gap-2 cursor-pointer">
                      <span className="text-xs text-text-muted">Hide in Portfolio</span>
                      <div
                        onClick={() => field.onChange(!field.value)}
                        className={`w-8 h-4 rounded-full transition-colors relative ${field.value ? 'bg-red-500' : 'bg-white/20'}`}
                      >
                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-transform ${field.value ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                      </div>
                    </label>
                  )}
                />
              </div>
              <input {...register(name as keyof FormData)} placeholder="https://..." className="input-field" />
            </div>
          ))}
        </div>

        {/* Media */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-text-primary">Media</h2>

          {/* App Icon */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-3">App Icon</label>
            <div className="flex items-center gap-4">
              {appIcon ? (
                <img src={appIcon} alt="icon" className="w-16 h-16 rounded-xl object-cover" />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-white/5 border border-[rgba(99,102,241,0.15)] flex items-center justify-center text-text-muted">
                  <Upload size={20} />
                </div>
              )}
              <input ref={iconRef} type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) handleIconUpload(e.target.files[0]); }} />
              <button
                type="button"
                onClick={() => iconRef.current?.click()}
                disabled={iconUploading}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl text-sm transition-all disabled:opacity-50"
              >
                {iconUploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                Upload Icon
              </button>
            </div>
          </div>

          {/* Screenshots */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-3">
              Screenshots
              <span className="ml-2 text-xs text-text-muted font-normal">Drag to reorder</span>
            </label>
            <input
              ref={screenshotRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => { if (e.target.files) handleScreenshotUpload(e.target.files); }}
            />
            <button
              type="button"
              onClick={() => screenshotRef.current?.click()}
              disabled={screenshotUploading}
              className="flex items-center gap-2 px-4 py-2.5 border border-dashed border-[rgba(99,102,241,0.3)] rounded-xl text-text-secondary text-sm hover:border-accent-indigo hover:text-accent-indigo transition-all disabled:opacity-50"
            >
              {screenshotUploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
              {screenshotUploading ? 'Uploading...' : 'Upload Screenshots'}
            </button>

            {/* Sortable grid */}
            {screenshots && screenshots.length > 0 && (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={(screenshots ?? []).map((_, i) => String(i))} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-3">
                    {screenshots.map((url, i) => (
                      <SortableScreenshot
                        key={`${url}-${i}`}
                        id={String(i)}
                        url={url}
                        onRemove={() => setValue('screenshots', screenshots.filter((_, idx) => idx !== i))}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
          
          {/* APK File */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium text-text-secondary">APK File</label>
              <Controller
                control={control}
                name="hideApkUrl"
                render={({ field }) => (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-text-muted">Hide in Portfolio</span>
                    <div
                      onClick={() => field.onChange(!field.value)}
                      className={`w-8 h-4 rounded-full transition-colors relative ${field.value ? 'bg-red-500' : 'bg-white/20'}`}
                    >
                      <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow transition-transform ${field.value ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                    </div>
                  </label>
                )}
              />
            </div>
            <div className="flex items-center gap-4">
              <input ref={apkRef} type="file" accept=".apk" className="hidden" onChange={(e) => { if (e.target.files?.[0]) handleApkUpload(e.target.files[0]); }} />
              <button
                type="button"
                onClick={() => apkRef.current?.click()}
                disabled={apkUploading}
                className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl text-sm transition-all disabled:opacity-50"
              >
                {apkUploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                Upload APK
              </button>
              {apkUrl && (
                <div className="flex items-center gap-2 text-sm text-accent-cyan">
                  <span className="truncate max-w-[200px]">{apkUrl.split('/').pop()?.split('?')[0] || 'APK Uploaded'}</span>
                  <button
                    type="button"
                    onClick={() => setValue('apkUrl', '')}
                    className="p-1 hover:bg-red-500/20 text-red-400 rounded-md transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/projects')}
            className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl text-sm transition-all"
          >
            Cancel
          </button>
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white font-semibold rounded-xl shadow-glow-indigo disabled:opacity-60 text-sm"
          >
            {isSubmitting && <Loader2 size={15} className="animate-spin" />}
            {isEdit ? 'Save Changes' : 'Create Project'}
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default ProjectFormPage;
