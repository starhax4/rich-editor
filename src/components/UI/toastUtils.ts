import { ToastMessage } from "./Toast";

// Helper function to show toast
export const showToast = (
  message: string,
  type: "success" | "error" | "info" = "info",
  duration = 3000
) => {
  const toast: ToastMessage = {
    id: Date.now().toString() + Math.random().toString(36),
    message,
    type,
    duration,
  };

  window.dispatchEvent(new CustomEvent("show-toast", { detail: toast }));
};
