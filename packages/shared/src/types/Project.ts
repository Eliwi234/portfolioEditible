import { Timestamp } from 'firebase/firestore';

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription?: string;
  techTags: string[];
  githubUrl?: string;
  playStoreUrl?: string;
  demoUrl?: string;
  screenshots: string[];
  appIcon?: string;
  apkUrl?: string;
  hideGithubUrl?: boolean;
  hidePlayStoreUrl?: boolean;
  hideDemoUrl?: boolean;
  hideApkUrl?: boolean;
  isPublished: boolean;
  isFeatured: boolean;
  order: number;
  category: 'mobile' | 'web' | 'ai';
  createdAt: Timestamp;
}

export type ProjectCategory = 'mobile' | 'web' | 'ai';
