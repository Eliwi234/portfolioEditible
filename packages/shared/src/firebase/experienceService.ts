import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './config';
import type { Experience } from '../types/Experience';

const COLLECTION = 'experiences';

export const getExperiences = async (): Promise<Experience[]> => {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Experience))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};

export const addExperience = async (data: Omit<Experience, 'id'>): Promise<string> => {
  const ref = await addDoc(collection(db, COLLECTION), data);
  return ref.id;
};

export const updateExperience = async (id: string, data: Partial<Experience>): Promise<void> => {
  await updateDoc(doc(db, COLLECTION, id), data as Record<string, unknown>);
};

export const deleteExperience = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION, id));
};
