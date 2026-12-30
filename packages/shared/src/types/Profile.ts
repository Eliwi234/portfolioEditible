export interface PublishedApp {
  name: string;
  description: string;
  category: string;
  rating: number;
  playStoreUrl: string;
  icon: string;
  order: number;
}

export interface Profile {
  name: string;
  title: string;
  bio: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  cvUrl: string;
  avatarUrl: string;
  languages?: string;
  university?: string;
  universityDegree?: string;
  universityYear?: string;
  yearsExperience?: number;
  projectsBuilt?: number;
  publishedApps?: PublishedApp[];
}

export interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: import('firebase/firestore').Timestamp;
}
