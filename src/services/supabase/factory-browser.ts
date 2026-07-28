import type { IAuthService } from "@services/interfaces/auth";
import type { IStorageService } from "@services/interfaces/storage";
import { getBrowserSupabaseClient } from "@services/supabase/client";
import { SupabaseAuthService } from "@services/supabase/implementations/supabase-auth-service";
import { SupabaseStorageService } from "@services/supabase/implementations/supabase-storage-service";

export function createBrowserAuthService(): IAuthService {
  return new SupabaseAuthService(getBrowserSupabaseClient() as never);
}

export function createBrowserStorageService(): IStorageService {
  return new SupabaseStorageService(getBrowserSupabaseClient() as never);
}
