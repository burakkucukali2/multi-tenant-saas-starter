import type { DatabaseError } from "@services/interfaces/types";

export type StorageUploadInput = {
  bucket: string;
  path: string;
  body: Blob | ArrayBuffer | File | FormData | string;
  contentType?: string;
  upsert?: boolean;
};

export type StorageResult<T> = {
  data: T | null;
  error: DatabaseError | null;
};

export interface IStorageService {
  upload(input: StorageUploadInput): Promise<StorageResult<{ path: string }>>;
  download(bucket: string, path: string): Promise<StorageResult<Blob>>;
  remove(bucket: string, paths: string[]): Promise<StorageResult<Record<string, never>>>;
  getPublicUrl(bucket: string, path: string): string;
}
