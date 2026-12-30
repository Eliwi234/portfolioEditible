import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Project } from '../types/Project';

const COLLECTION = 'projects';

export const getPublishedProjects = async (): Promise<Project[]> => {
  // Use simple where without orderBy to avoid needing a composite index.
  // Sort client-side instead.
  const q = query(collection(db, COLLECTION), where('isPublished', '==', true));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Project))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};

export const getAllProjects = async (): Promise<Project[]> => {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Project))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};

export const getProjectBySlug = async (slug: string): Promise<Project | null> => {
  const q = query(collection(db, COLLECTION), where('slug', '==', slug));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as Project;
};

export const addProject = async (data: Omit<Project, 'id' | 'createdAt'>): Promise<string> => {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: Timestamp.now(),
  });
  return ref.id;
};

export const updateProject = async (id: string, data: Partial<Project>): Promise<void> => {
  await updateDoc(doc(db, COLLECTION, id), data as Record<string, unknown>);
};

export const deleteProject = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION, id));
};
