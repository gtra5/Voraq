import { useToastStore } from '../stores/toastStore';

export const useToast = () => {
  const { toast, show, dismiss } = useToastStore();
  
  return {
    toast,
    showToast: show,
    dismiss,
  };
};