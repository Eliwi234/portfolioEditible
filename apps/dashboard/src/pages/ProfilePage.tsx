import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Upload, Save } from 'lucide-react';
import { getProfile, setProfile } from '@portfolio/shared/firebase';
import { uploadFile } from '@portfolio/shared/firebase';
import { DEFAULT_PROFILE } from '@portfolio/shared';
import type { Profile } from '@portfolio/shared/types';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  bio: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  location: z.string().min(1),
  github: z.string().url(),
  linkedin: z.string().url().optional().or(z.literal('')),
  cvUrl: z.string().optional().or(z.literal('')),
  avatarUrl: z.string().optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

const ProfilePage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [cvUploading, setCvUploading] = useState(false);
  const avatarRef = useRef<HTMLInputElement>(null);
  const cvRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '', title: '', bio: '', email: '', phone: '',
      location: '', github: '', linkedin: '', cvUrl: '', avatarUrl: '',
    },
  });

  const avatarUrl = watch('avatarUrl');

  useEffect(() => {
    getProfile().then((p) => {
      reset(p ?? DEFAULT_PROFILE);
      setLoading(false);
    }).catch(() => {
      reset(DEFAULT_PROFILE);
      setLoading(false);
    });
  }, [reset]);

  const handleAvatarUpload = async (file: File) => {
    setAvatarUploading(true);
    try {
      const url = await uploadFile(`profile/avatar_${Date.now()}`, file);
      setValue('avatarUrl', url);
      toast.success('Avatar uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleCvUpload = async (file: File) => {
    setCvUploading(true);
    try {
      const url = await uploadFile(`profile/cv_${Date.now()}.pdf`, file);
      setValue('cvUrl', url);
      toast.success('CV uploaded');
    } catch {
      toast.error('Upload failed');
    } finally {
      setCvUploading(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    try {
      await setProfile(data as Profile);
      toast.success('Profile saved!');
    } catch {
      toast.error('Failed to save profile');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-accent-indigo border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Profile Settings</h1>
        <p className="text-text-secondary text-sm mt-1">Manage your public profile information</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Avatar */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-text-primary mb-4">Avatar</h2>
          <div className="flex items-center gap-5">
            {avatarUrl ? (
              <img src={avatarUrl} alt="avatar" className="w-20 h-20 rounded-2xl object-cover ring-2 ring-accent-indigo/30" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan flex items-center justify-center text-white text-2xl font-bold">
                AE
              </div>
            )}
            <div className="space-y-2">
              <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) handleAvatarUpload(e.target.files[0]); }} />
              <button type="button" onClick={() => avatarRef.current?.click()} disabled={avatarUploading} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-text-secondary rounded-xl text-sm transition-all disabled:opacity-50">
                {avatarUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                Upload Avatar
              </button>
              <p className="text-xs text-text-muted">JPG, PNG, WebP. Max 2MB</p>
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-text-primary">Personal Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { name: 'name', label: 'Full Name', placeholder: 'Ahmad Eliwi' },
              { name: 'title', label: 'Title', placeholder: 'Front-End Developer (React & Flutter)' },
              { name: 'email', label: 'Email', placeholder: 'ahmadeliwi544@gmail.com' },
              { name: 'phone', label: 'Phone', placeholder: '+963 943893722' },
              { name: 'location', label: 'Location', placeholder: 'Damascus, Syria' },
            ].map(({ name, label, placeholder }) => (
              <div key={name}>
                <label className="label-field">{label}</label>
                <input {...register(name as keyof FormData)} placeholder={placeholder} className="input-field" />
                {errors[name as keyof FormData] && (
                  <p className="text-red-400 text-xs mt-1">{errors[name as keyof FormData]?.message as string}</p>
                )}
              </div>
            ))}
          </div>
          <div>
            <label className="label-field">Bio</label>
            <textarea {...register('bio')} rows={4} className="input-field resize-y" placeholder="Tell your story..." />
            {errors.bio && <p className="text-red-400 text-xs mt-1">{errors.bio.message}</p>}
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6 space-y-5">
          <h2 className="text-base font-semibold text-text-primary">Social Links</h2>
          {[
            { name: 'github', label: 'GitHub URL', placeholder: 'https://github.com/Eliwi234' },
            { name: 'linkedin', label: 'LinkedIn URL', placeholder: 'https://linkedin.com/in/your-profile' },
          ].map(({ name, label, placeholder }) => (
            <div key={name}>
              <label className="label-field">{label}</label>
              <input {...register(name as keyof FormData)} placeholder={placeholder} className="input-field" />
              {errors[name as keyof FormData] && (
                <p className="text-red-400 text-xs mt-1">{errors[name as keyof FormData]?.message as string}</p>
              )}
            </div>
          ))}
        </div>

        {/* CV Upload */}
        <div className="bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-text-primary mb-4">CV / Resume</h2>
          <input ref={cvRef} type="file" accept=".pdf" className="hidden" onChange={(e) => { if (e.target.files?.[0]) handleCvUpload(e.target.files[0]); }} />
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => cvRef.current?.click()} disabled={cvUploading} className="flex items-center gap-2 px-4 py-2.5 border border-dashed border-[rgba(99,102,241,0.3)] rounded-xl text-text-secondary text-sm hover:border-accent-indigo hover:text-accent-indigo transition-all disabled:opacity-50">
              {cvUploading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
              Upload CV PDF
            </button>
            {watch('cvUrl') && (
              <a href={watch('cvUrl')} target="_blank" rel="noreferrer" className="text-xs text-accent-cyan hover:text-accent-indigo transition-colors">
                View current CV
              </a>
            )}
          </div>
        </div>

        {/* Save */}
        <div className="flex justify-end">
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-accent-indigo to-accent-cyan text-white font-semibold rounded-xl shadow-glow-indigo disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Profile
          </motion.button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
