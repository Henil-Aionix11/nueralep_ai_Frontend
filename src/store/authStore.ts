import { create } from 'zustand';
import { authApi } from '@/lib/api/auth';
import { AuthState, LoginCredentials } from '@/lib/types/auth';
import { toast } from 'sonner';

// Cookie utilities
const setCookie = (name: string, value: string, days: number = 7) => {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/`;
};

const getCookie = (name: string): string | null => {
  const nameEQ = name + '=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return c.substring(nameEQ.length, c.length);
    }
  }
  return null;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  // Superadmin state
  token: null,
  email: null,
  isAuthenticated: false,
  
  // Tenant state
  tenantToken: null,
  tenantEmail: null,
  tenantId: null,
  tenantName: null,
  isTenantAuthenticated: false,

  // Superadmin login
  loginSuperadmin: async (credentials: LoginCredentials) => {
    try {
      const response = await authApi.loginSuperadmin(credentials);
      const responseData = response.result?.data;
      
      if (!responseData || !responseData.access_token) {
        throw new Error('Invalid response from server');
      }

      const { access_token, email } = responseData;

      // Save to localStorage and cookies
      localStorage.setItem('auth_token', access_token);
      localStorage.setItem('auth_email', email);
      setCookie('auth_token', access_token, 7);
      setCookie('auth_email', email, 7);

      // Update state
      set({
        token: access_token,
        email: email,
        isAuthenticated: true,
      });

      toast.success('Superadmin login successful!');
      return true;
    } catch (error: any) {
      console.error(' [AUTH] Superadmin login error:', error);
      
      let errorMessage = 'Login failed';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message === 'Network Error') {
        errorMessage = 'Cannot connect to server';
      } else if (error.message) {
        errorMessage = error.message;
      }

      throw error;
    }
  },

  // Tenant login
  loginTenant: async (credentials: LoginCredentials) => {
    try {
      const response = await authApi.loginTenant(credentials);
      const responseData = response.result?.data;
      
      if (!responseData || !responseData.access_token) {
        throw new Error('Invalid response from server');
      }

      const { access_token, tenant } = responseData;

      // Save to localStorage and cookies
      localStorage.setItem('tenant_token', access_token);
      localStorage.setItem('tenant_email', tenant.email);
      localStorage.setItem('tenant_id', tenant.id.toString());
      localStorage.setItem('tenant_name', tenant.name);
      setCookie('tenant_token', access_token, 7);
      setCookie('tenant_email', tenant.email, 7);

      // Update state
      set({
        tenantToken: access_token,
        tenantEmail: tenant.email,
        tenantId: tenant.id,
        tenantName: tenant.name,
        isTenantAuthenticated: true,
      });

      toast.success('Login successful!');
      return true;
    } catch (error: any) {
      console.error(' [AUTH] Tenant login error:', error);
      
      let errorMessage = 'Login failed';
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message === 'Network Error') {
        errorMessage = 'Cannot connect to server';
      } else if (error.message) {
        errorMessage = error.message;
      }

      throw error;
    }
  },

  // Superadmin logout
  logoutSuperadmin: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_email');
    deleteCookie('auth_token');
    deleteCookie('auth_email');

    set({
      token: null,
      email: null,
      isAuthenticated: false,
    });

    toast.success('Logged out successfully');
  },

  // Tenant logout
  logoutTenant: () => {
    localStorage.removeItem('tenant_token');
    localStorage.removeItem('tenant_email');
    localStorage.removeItem('tenant_id');
    localStorage.removeItem('tenant_name');
    deleteCookie('tenant_token');
    deleteCookie('tenant_email');

    set({
      tenantToken: null,
      tenantEmail: null,
      tenantId: null,
      tenantName: null,
      isTenantAuthenticated: false,
    });

    toast.success('Logged out successfully');
  },

  setToken: (token: string, email: string) => {
    set({
      token,
      email,
      isAuthenticated: true,
    });
  },

  setTenantToken: (token: string, email: string, tenantId: number, tenantName: string) => {
    set({
      tenantToken: token,
      tenantEmail: email,
      tenantId,
      tenantName,
      isTenantAuthenticated: true,
    });
  },
}));
