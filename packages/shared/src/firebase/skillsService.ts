import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './config';
import type { Skill } from '../types/Skill';

const COLLECTION = 'skills';

export const getSkills = async (): Promise<Skill[]> => {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as Skill))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
};

export const addSkill = async (data: Omit<Skill, 'id'>): Promise<string> => {
  const ref = await addDoc(collection(db, COLLECTION), data);
  return ref.id;
};

export const updateSkill = async (id: string, data: Partial<Skill>): Promise<void> => {
  await updateDoc(doc(db, COLLECTION, id), data as Record<string, unknown>);
};

export const deleteSkill = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION, id));
};
