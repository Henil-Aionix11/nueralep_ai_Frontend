'use client';

import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const { 
    token, 
    email, 
    isAuthenticated, 
    loginSuperadmin, 
    logoutSuperadmin, 
    setToken,
    // Tenant
    tenantToken,
    tenantEmail,
    tenantId,
    tenantName,
    isTenantAuthenticated,
    loginTenant,
    logoutTenant,
    setTenantToken
  } = useAuthStore();

  return {
    // Superadmin
    token,
    email,
    isAuthenticated,
    login: loginSuperadmin, // Keep old name for compatibility
    logout: logoutSuperadmin,
    setToken,
    // Tenant
    tenantToken,
    tenantEmail,
    tenantId,
    tenantName,
    isTenantAuthenticated,
    loginTenant,
    logoutTenant,
    setTenantToken,
  };
}
