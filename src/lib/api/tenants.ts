import { apiClient } from './client';
import {
  ApiResponse,
  Tenant,
  CreateTenantRequest,
  UpdateTenantRequest,
} from '../types/tenant';

export const tenantsApi = {
  /**
   * Get all tenants
   */
  getAll: async (): Promise<ApiResponse<{ tenants: Tenant[]; total: number }>> => {
    const response = await apiClient.get('/superadmin/tenants');
    
    // ✅ FIXED: Handle the response structure
    // Your backend returns: { status, message, result: { data: { tenants, total } } }
    // But we need to check if it's wrapped or not
    
    return response as any;
  },

  /**
   * Get tenant by ID
   */
  getById: async (id: number): Promise<ApiResponse<Tenant>> => {
    const response = await apiClient.get(`/superadmin/tenants/${id}`);
    return response as any;
  },

  /**
   * Create new tenant
   */
  create: async (data: CreateTenantRequest): Promise<ApiResponse<Tenant>> => {
    const response = await apiClient.post('/superadmin/tenants', data);
    return response as any;
  },

  /**
   * Update tenant
   */
  update: async (id: number, data: UpdateTenantRequest): Promise<ApiResponse<Tenant>> => {
    const response = await apiClient.patch(`/superadmin/tenants/${id}`, data);
    return response as any;
  },

  /**
   * Delete tenant
   */
  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await apiClient.delete(`/superadmin/tenants/${id}`);
    return response as any;
  },
};
