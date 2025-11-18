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

export interface AuthState {
  token: string | null;
  email: string | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  setToken: (token: string, email: string) => void;
}
