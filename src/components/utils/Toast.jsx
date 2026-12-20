import { toast } from "react-toastify";

// type can be: "success", "error", "info", "warning", "default"
export const showToast = (message, type = "default") => {
  if (!message) return;
  toast(message, { type });
};
