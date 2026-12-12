import api from "./axios";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  role: "customer";
}

export interface AuthResponse {
  user: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
  };
  token: string;
}

export interface AuthUserResponse {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  role?: string;
}



export interface HealthResponse {
  status: string;
  timestamp?: string;
}

export const registerCustomer = async (payload: RegisterPayload) => {
  const response = await api.post<AuthResponse>("/auth/register", payload);
  return response.data;
};

export const loginCustomer = async (payload: {
  email: string;
  password: string;
}) => {
  const response = await api.post<AuthResponse>("/auth/login", payload);
  return response.data;
};

export const getCurrentCustomer = async () => {
  const response = await api.get<{ user: AuthUserResponse }>("/auth/me");
  return response.data;
};

export const checkBackendHealth = async () => {
  const response = await api.get<HealthResponse>("/health");
  return response.data;
};

export const loginWithFirebase = async (idToken: string) => {
  const response = await api.post<AuthResponse>("/auth/firebase", {
    idToken,
  });

  return response.data;
};
