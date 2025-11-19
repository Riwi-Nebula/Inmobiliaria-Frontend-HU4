export type Role = 'Admin' | 'Customer';

export interface RegisterDto {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: Role;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RefreshDto {
  email: string;
  refreshToken: string;
}

export interface CustomerDto {
  id: number;
  name: string;
  email: string;
  phone: string;
}

export interface AddCustomerDto {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface UpdateCustomerDto {
  name: string;
  phone: string;
}

export interface AuthState {
  token: string;
  refreshToken: string;
  email: string;
  role: Role;
}
