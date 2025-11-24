export interface Agent {
  id: number;
  agent_name: string;
  created_at: string;
}

export interface Tenant {
  id: number;
  name: string;
  email: string;
  country: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  end_date?: string;
  agents: Agent[];
}

export interface TenantFormData {
  name: string;
  email: string;
  password?: string;
  country: string;
  agent_names: string[];
  end_date?: string;
}

export interface CreateTenantRequest {
  name: string;
  email: string;
  password: string;
  country: string;
  agent_names: string[];
  end_date?: string;
}

export interface UpdateTenantRequest {
  name?: string;
  country?: string;
  is_active?: boolean;
  agent_names?: string[];
  end_date?: string;
}

export interface ApiResponse<T = any> {
  status: number;
  message: string;
  result: {
    data: T;
    metadata: null;
  } | null;
  errors: null;
}

export interface TenantResponse extends ApiResponse<Tenant> {}

export interface TenantsListResponse extends ApiResponse<{
  tenants: Tenant[];
  total: number;
}> {}

export type ModalMode = 'create' | 'edit' | 'view';
