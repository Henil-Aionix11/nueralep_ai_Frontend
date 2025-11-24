import { apiClient } from './client';
import { LoginCredentials, LoginResponse, TenantLoginResponse } from '../types/auth';

export const authApi = {
  /**
   * Login as superadmin
   */
  loginSuperadmin: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>(
      '/superadmin/auth/login',
      credentials
    );
    return response as any;
  },

  /**
   * Login as tenant
   */
  loginTenant: async (credentials: LoginCredentials): Promise<TenantLoginResponse> => {
    const response = await apiClient.post<TenantLoginResponse>(
      '/tenant/auth/login',
      credentials
    );
    return response as any;
  },
};
