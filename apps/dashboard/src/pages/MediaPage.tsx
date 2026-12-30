import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, Trash2, Copy, FolderOpen, Loader2 } from 'lucide-react';
import { listFiles, getFileUrl, deleteFile, uploadFile } from '@portfolio/shared/firebase';
import type { StorageReference } from 'firebase/storage';
import toast from 'react-hot-toast';

interface FileItem {
  name: string;
  ref: StorageReference;
  url?: string;
}

const MediaPage: React.FC = () => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    try {
      const items = await listFiles('projects');
      const withUrls = await Promise.all(
        items.map(async (item) => {
          try {
            const url = await getFileUrl(item.ref);
            return { ...item, url };
          } catch {
            return item;
          }
        })
      );
      setFiles(withUrls);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleUpload = async (fileList: FileList) => {
    setUploading(true);
    setUploadProgress(0);
    try {
      for (const file of Array.from(fileList)) {
        await uploadFile(`projects/${file.name}`, file, setUploadProgress);
      }
      toast.success('Files uploaded!');
      load();
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (fileRef: StorageReference) => {
    try {
      await deleteFile(fileRef.fullPath);
      toast.success('File deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copied!');
  };

  const isImage = (name: string) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(name);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Media Manager</h1>
        <p className="text-text-secondary text-sm mt-1">{files.length} files in storage</p>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files) handleUpload(e.dataTransfer.files); }}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-accent-indigo bg-accent-indigo/10'
            : 'border-[rgba(99,102,241,0.3)] hover:border-accent-indigo hover:bg-white/3'
        }`}
      >
        <input ref={fileRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) handleUpload(e.target.files); }} />
        <div className="flex flex-col items-center gap-3">
          {uploading ? (
            <>
              <Loader2 size={36} className="text-accent-indigo animate-spin" />
              <p className="text-text-secondary text-sm">Uploading... {Math.round(uploadProgress)}%</p>
              <div className="w-64 bg-white/10 rounded-full h-2">
                <div className="bg-gradient-to-r from-accent-indigo to-accent-cyan h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </>
          ) : (
            <>
              <Upload size={36} className="text-text-muted" />
              <div>
                <p className="text-text-primary font-medium">Drop files here or click to upload</p>
                <p className="text-text-muted text-sm mt-1">Images, PDFs, any file type</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Files Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <div key={i} className="aspect-video bg-[#1a1a2e] rounded-xl animate-pulse" />)}
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-16 text-text-secondary">
          <FolderOpen size={48} className="mx-auto mb-3 opacity-30" />
          <p>No files uploaded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {files.map((file, i) => (
            <motion.div
              key={file.name}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className="group relative bg-[#1a1a2e] border border-[rgba(99,102,241,0.15)] rounded-xl overflow-hidden hover:border-[rgba(99,102,241,0.3)] transition-all"
            >
              {isImage(file.name) && file.url ? (
                <img src={file.url} alt={file.name} className="w-full aspect-video object-cover" loading="lazy" />
              ) : (
                <div className="w-full aspect-video flex items-center justify-center bg-white/5">
                  <FolderOpen size={32} className="text-text-muted" />
                </div>
              )}
              <div className="p-3">
                <p className="text-xs text-text-secondary truncate font-mono">{file.name}</p>
              </div>
              {/* Hover actions */}
              <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                {file.url && (
                  <button
                    onClick={(e) => { e.stopPropagation(); copyUrl(file.url!); }}
                    className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all"
                    title="Copy URL"
                  >
                    <Copy size={16} />
                  </button>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(file.ref); }}
                  className="p-2.5 bg-red-500/20 hover:bg-red-500/40 rounded-xl text-red-400 transition-all"
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaPage;
