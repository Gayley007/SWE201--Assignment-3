// Thin convenience hook that re-exposes the most common auth-store slices
// in one call. Screens that just need "am I signed in and who am I" don't
// have to remember three selector names.
//
// Usage:
//   const { user, isAuthenticated, logout } = useAuth();

import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const login = useAuthStore((state) => state.login);
  const signup = useAuthStore((state) => state.signup);
  const logout = useAuthStore((state) => state.logout);
  const clearError = useAuthStore((state) => state.clearError);

  return {
    user,
    token,
    isAuthenticated: !!token,
    isLoading,
    error,
    hasHydrated,
    login,
    signup,
    logout,
    clearError,
  };
}