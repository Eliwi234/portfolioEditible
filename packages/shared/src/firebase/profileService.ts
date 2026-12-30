import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './config';
import type { Profile } from '../types/Profile';

const DOC_PATH = 'profile/main';

export const getProfile = async (): Promise<Profile | null> => {
  const snap = await getDoc(doc(db, DOC_PATH));
  if (!snap.exists()) return null;
  return snap.data() as Profile;
};

export const setProfile = async (data: Profile): Promise<void> => {
  await setDoc(doc(db, DOC_PATH), data);
};

export const updateProfile = async (data: Partial<Profile>): Promise<void> => {
  await updateDoc(doc(db, DOC_PATH), data as Record<string, unknown>);
};
