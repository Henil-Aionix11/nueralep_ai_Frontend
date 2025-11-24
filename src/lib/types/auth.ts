export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponseData {
  access_token: string;
  token_type: string;
  email: string;
}

export interface LoginResponse {
  status: number;
  message: string;
  result: {
    data: LoginResponseData;
    metadata: null;
  };
  errors: null;
}

// Tenant login response types
export interface TenantInfo {
  id: number;
  name: string;
  email: string;
  agents: Array<{
    id: number;
    name: string;
  }>;
}

export interface TenantLoginResponseData {
  access_token: string;
  token_type: string;
  tenant: TenantInfo;
}

export interface TenantLoginResponse {
  status: number;
  message: string;
  result: {
    data: TenantLoginResponseData;
    metadata: null;
  };
  errors: null;
}

export interface AuthState {
  // Superadmin state
  token: string | null;
  email: string | null;
  isAuthenticated: boolean;
  
  // Tenant state
  tenantToken: string | null;
  tenantEmail: string | null;
  tenantId: number | null;
  tenantName: string | null;
  isTenantAuthenticated: boolean;
  
  // Actions
  loginSuperadmin: (credentials: LoginCredentials) => Promise<boolean>;
  loginTenant: (credentials: LoginCredentials) => Promise<boolean>;
  logoutSuperadmin: () => void;
  logoutTenant: () => void;
  setToken: (token: string, email: string) => void;
  setTenantToken: (token: string, email: string, tenantId: number, tenantName: string) => void;
}
