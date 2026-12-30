import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
  listAll,
  StorageReference,
} from 'firebase/storage';
import { storage } from './config';

export interface UploadProgress {
  progress: number;
  url?: string;
  error?: Error;
}

export const uploadFile = (
  path: string,
  file: File,
  onProgress?: (progress: number) => void
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      (error) => reject(error),
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(url);
      }
    );
  });
};

export const deleteFile = async (path: string): Promise<void> => {
  await deleteObject(ref(storage, path));
};

export const listFiles = async (
  path: string
): Promise<{ name: string; ref: StorageReference }[]> => {
  const result = await listAll(ref(storage, path));
  return result.items.map((item) => ({ name: item.name, ref: item }));
};

export const getFileUrl = async (storageRef: StorageReference): Promise<string> => {
  return getDownloadURL(storageRef);
};
