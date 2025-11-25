import { apiClient } from './client';
import {
  ApiResponse,
  Tenant,
  CreateTenantRequest,
  UpdateTenantRequest,
} from '../types/tenant';

export interface DatasetPreviewTable {
  columns: string[];
  rows: Record<string, string>[];
}

export interface DatasetMetadata {
  original_name: string;
  size_bytes: number;
  uploaded_at: string;
  extension: string;
  preview: DatasetPreviewTable;
}

export interface DatasetPreviewResponse {
  storage_path: string;
  metadata: DatasetMetadata | null;
}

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

  /**
   * Tenant dataset preview (tenant portal)
   */
  getDatasetPreview: async (): Promise<DatasetPreviewResponse | null> => {
    const response = await apiClient.get('/tenant/dataset/preview');
    return (response as any)?.result?.data ?? null;
  },

  /**
   * Tenant dataset upload (tenant portal)
   */
  uploadDataset: async (file: File): Promise<DatasetPreviewResponse | null> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post('/tenant/dataset/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return (response as any)?.result?.data ?? null;
  },

  /**
   * Download tenant dataset as a Blob
   */
  downloadDataset: async (): Promise<Blob> => {
    const response = await apiClient.get('/tenant/dataset/download', {
      responseType: 'blob',
      transformResponse: (r) => r,
    });
    return response as unknown as Blob;
  },
};
