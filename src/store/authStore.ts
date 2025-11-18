import { create } from 'zustand';
import { authApi } from '@/lib/api/auth';
import { AuthState, LoginCredentials } from '@/lib/types/auth';
import { toast } from 'sonner';

// ✅ Cookie utilities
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
      const value = c.substring(nameEQ.length, c.length);

      return value;
    }
  }

  return null;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;

};

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  email: null,
  isAuthenticated: false,

  login: async (credentials: LoginCredentials) => {
  try {
   
    const response = await authApi.login(credentials);
    const responseData = response.result?.data ;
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

    toast.success('Login successful!');
    return true;
    
  } catch (error: any) {
    console.error('❌ [AUTH] Login error:', error);

    // ✅ FIXED: Better error handling
    let errorMessage = 'Login failed';

    // Check for 'detail' field (your backend uses this)
    if (error.response?.data?.detail) {
      errorMessage = error.response.data.detail;
    } 
    // Check for 'message' field
    else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    }
    // Network errors
    else if (error.message === 'Network Error') {
      errorMessage = 'Cannot connect to server';
    }
    // Generic error message
    else if (error.message) {
      errorMessage = error.message;
    }

    // Don't show toast here - let LoginForm handle it
    console.error('❌ Error message:', errorMessage);
    throw error;
  }
},


  logout: () => {
   

    // Clear localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_email');

    // Clear cookies
    deleteCookie('auth_token');
    deleteCookie('auth_email');

    // Clear state
    set({
      token: null,
      email: null,
      isAuthenticated: false,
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
}));
