import { useAuthStore } from '../stores/authStore';

export const useAuth = () => {
  const { user, isAuthenticated, loading, setAuthUser, logout, restoreSession } = useAuthStore();
  
  return {
    user,
    isAuthenticated,
    loading,
    setAuthUser,
    logout,
    restoreSession,
  };
};