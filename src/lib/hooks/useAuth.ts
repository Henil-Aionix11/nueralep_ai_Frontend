'use client';

import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const { token, email, isAuthenticated, login, logout, setToken } = useAuthStore();

  return {
    token,
    email,
    isAuthenticated,
    login,
    logout,
    setToken,
  };
}
