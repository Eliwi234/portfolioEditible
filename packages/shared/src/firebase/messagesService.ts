import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import type { Message } from '../types/Profile';

const COLLECTION = 'messages';

export const getMessages = async (): Promise<Message[]> => {
  const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message));
};

export const sendMessage = async (
  data: Omit<Message, 'id' | 'read' | 'createdAt'>
): Promise<string> => {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    read: false,
    createdAt: Timestamp.now(),
  });
  return ref.id;
};

export const markMessageRead = async (id: string, read: boolean): Promise<void> => {
  await updateDoc(doc(db, COLLECTION, id), { read });
};

export const deleteMessage = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTION, id));
};
