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
  status?: string;
  success?: boolean;
  timestamp?: string;
}

function unwrapData<T>(raw: any): T {
  return (raw && typeof raw === "object" && "data" in raw ? raw.data : raw) as T;
}

export const registerCustomer = async (payload: RegisterPayload) => {
  const response = await api.post("/auth/register", payload);
  return unwrapData<AuthResponse>(response.data);
};

export const loginCustomer = async (payload: {
  email: string;
  password: string;
}) => {
  const response = await api.post("/auth/login", payload);
  return unwrapData<AuthResponse>(response.data);
};

export const loginWithFirebase = async (idToken: string) => {
  const response = await api.post("/auth/firebase", { idToken });
  return unwrapData<AuthResponse>(response.data);
};

export const getCurrentCustomer = async () => {
  const response = await api.get("/auth/me");
  return unwrapData<{ user: AuthUserResponse }>(response.data);
};

export const checkBackendHealth = async () => {
  const response = await api.get<HealthResponse>("/health");
  return response.data;
};
