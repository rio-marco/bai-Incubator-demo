import { toast } from "sonner";

export const notifySuccess = (message: string) => toast.success(message);

export const notifyError = (message: string) => toast.error(message);

export const notifyLoading = (message = "Please wait...") =>
  toast.loading(message);

export const dismissToast = (id?: string | number) => toast.dismiss(id);
