// src/lib/api/client.ts

import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1';

// Cookie utility
const getCookie = (name: string): string | null => {
  const nameEQ = name + '=';
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
};

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor: use correct token for /tenant requests
apiClient.interceptors.request.use(
  (config) => {
    let token = null;

    if (typeof window !== 'undefined') {
      // If the API path is for tenant, use tenant_token. Otherwise, use auth_token.
      if (
        (config.url && config.url.includes('/tenant/')) ||
        window.location.pathname.startsWith('/tenant')
      ) {
        token = getCookie('tenant_token') || localStorage.getItem('tenant_token');
      } else {
        token = getCookie('auth_token') || localStorage.getItem('auth_token');
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: always unwrap .data for you
apiClient.interceptors.response.use(
  (response) => {
    return response.data; // <== Crucial: makes res = {status, result, ...}, not AxiosResponse
  },
  (error) => {
    // console.error(' [API] Response error:', error.response?.status, error.response?.data);

    if (error.response?.status === 401) {
      // Check if this is a login request - if so, DO NOT redirect
      // We want the login form to handle the error and show it to the user
      const isLoginRequest = error.config?.url?.includes('/auth/login');

      if (!isLoginRequest && typeof window !== 'undefined') {
        // Clear all tokens on 401
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_email');
        localStorage.removeItem('tenant_token');
        localStorage.removeItem('tenant_email');
        document.cookie = 'auth_token=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';
        document.cookie = 'auth_email=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';
        document.cookie = 'tenant_token=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';

        // Dispatch a custom event that a client component can listen to
        // and perform a smooth router.push() instead of window.location.href
        window.dispatchEvent(new CustomEvent('auth:unauthorized'));
      }
    }

    return Promise.reject(error);
  }
);
