import { toast } from "@lib/toast";
import type { QueryClient, UseMutationOptions } from "@tanstack/react-query";

export interface CreateAdminMutationOptions<TData, TVariables> {
  mutationFn: (vars: TVariables) => Promise<TData>;
  successMessage?: string;
  errorMessage?: string;
  toastId?: string;
  invalidate?: Parameters<QueryClient["invalidateQueries"]>[0][];
  remove?: Parameters<QueryClient["removeQueries"]>[0][];
  sync?: () => void | Promise<void>;
  onSuccess?: (data: TData, vars: TVariables) => void | Promise<void>;
  onError?: (err: Error) => void;
  onMutate?: UseMutationOptions<TData, Error, TVariables>["onMutate"];
}

export function createAdminMutation<TData, TVariables>(
  queryClient: QueryClient,
  options: CreateAdminMutationOptions<TData, TVariables>
): UseMutationOptions<TData, Error, TVariables> {
  return {
    mutationFn: options.mutationFn,
    onMutate: options.onMutate,
    onSuccess: async (data, vars) => {
      if (options.remove?.length) {
        await Promise.all(options.remove.map(q => queryClient.removeQueries(q)));
      }
      if (options.invalidate?.length) {
        await Promise.all(options.invalidate.map(q => queryClient.invalidateQueries(q)));
      }
      if (options.sync) {
        await options.sync();
      }
      if (options.successMessage) {
        toast.success(options.successMessage, options.toastId ? { id: options.toastId } : undefined);
      }
      await options.onSuccess?.(data, vars);
    },
    onError: (err: Error) => {
      const message = err.message || options.errorMessage;
      if (message) {
        toast.error(message, options.toastId ? { id: options.toastId } : undefined);
      }
      options.onError?.(err);
    },
  };
}

export function extractError(err: unknown): string | null {
  return (err as Error | null)?.message ?? null;
}
