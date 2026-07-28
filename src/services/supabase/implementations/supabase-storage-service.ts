import type { IStorageService, StorageUploadInput } from "@services/interfaces/storage";
import type { StorageResult } from "@services/interfaces/storage";
import { mapDatabaseError } from "@services/supabase/mappers";

type SupabaseStorageClient = {
  from: (bucket: string) => {
    upload: (
      path: string,
      body: StorageUploadInput["body"],
      options?: { contentType?: string; upsert?: boolean }
    ) => Promise<{ data: { path: string } | null; error: unknown }>;
    download: (path: string) => Promise<{ data: Blob | null; error: unknown }>;
    remove: (paths: string[]) => Promise<{ data: unknown; error: unknown }>;
    getPublicUrl: (path: string) => { data: { publicUrl: string } };
  };
};

type SupabaseStorageHost = {
  storage: SupabaseStorageClient;
};

export class SupabaseStorageService implements IStorageService {
  constructor(private readonly client: SupabaseStorageHost) {}

  async upload(input: StorageUploadInput): Promise<StorageResult<{ path: string }>> {
    const { data, error } = await this.client.storage
      .from(input.bucket)
      .upload(input.path, input.body, {
        contentType: input.contentType,
        upsert: input.upsert,
      });
    return {
      data: data ? { path: data.path } : null,
      error: mapDatabaseError(error as { message: string } | null),
    };
  }

  async download(bucket: string, path: string): Promise<StorageResult<Blob>> {
    const { data, error } = await this.client.storage.from(bucket).download(path);
    return { data, error: mapDatabaseError(error as { message: string } | null) };
  }

  async remove(bucket: string, paths: string[]): Promise<StorageResult<Record<string, never>>> {
    const { error } = await this.client.storage.from(bucket).remove(paths);
    return { data: {}, error: mapDatabaseError(error as { message: string } | null) };
  }

  getPublicUrl(bucket: string, path: string): string {
    return this.client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }
}
