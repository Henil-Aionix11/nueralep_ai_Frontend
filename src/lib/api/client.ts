import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api/v1';

// ✅ Cookie utility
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
  withCredentials: true, // ✅ Enable cookies
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    // Try cookies first, then localStorage
    let token = null;

    if (typeof window !== 'undefined') {
      token = getCookie('auth_token') || localStorage.getItem('auth_token');
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
 
    } else {
 
    }


    return config;
  },
  (error) => {
    console.error('❌ [API] Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {

    return response.data; // Return unwrapped data
  },
  (error) => {
    console.error('❌ [API] Response error:', error.response?.status, error.response?.data);

    if (error.response?.status === 401) {

      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_email');
        document.cookie = 'auth_token=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';
        document.cookie = 'auth_email=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);
