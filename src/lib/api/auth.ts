import { apiClient } from './client';
import { LoginCredentials, LoginResponse } from '../types/auth';

export const authApi = {
  /**
   * Login as superadmin
   */
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      '/superadmin/auth/login',
      credentials
    );
    return response as any; // Type assertion because interceptor already unwraps
  },
};
