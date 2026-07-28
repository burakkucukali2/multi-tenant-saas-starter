import { toast as sonnerToast } from "sonner";

type ToastOptions = {
  description?: string;
  id?: string;
};

export const toast = {
  success: (message: string, options?: ToastOptions) =>
    sonnerToast.success(message, {
      description: options?.description,
      id: options?.id,
    }),

  error: (message: string, options?: ToastOptions) =>
    sonnerToast.error(message, {
      description: options?.description,
      id: options?.id,
    }),

  info: (message: string, options?: ToastOptions) =>
    sonnerToast.info(message, {
      description: options?.description,
      id: options?.id,
    }),

  loading: (message: string, options?: { id?: string }) =>
    sonnerToast.loading(message, { id: options?.id }),

  dismiss: (id?: string | number) =>
    sonnerToast.dismiss(id),
};
