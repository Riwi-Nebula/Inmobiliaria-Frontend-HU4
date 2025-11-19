import { apiFetch } from "./apiClient";
import type { AddCustomerDto, CustomerDto, UpdateCustomerDto } from "../types";

export const customerService = {
  list(token: string) {
    return apiFetch<CustomerDto[]>("/api/customer", {
      token,
    });
  },
  getById(id: number, token: string) {
    return apiFetch<CustomerDto>(`/api/customer/${id}`, {
      token,
    });
  },
  create(dto: AddCustomerDto, token: string) {
    return apiFetch<CustomerDto>("/api/customer", {
      method: "POST",
      body: dto,
      token,
    });
  },
  update(id: number, dto: UpdateCustomerDto, token: string) {
    return apiFetch<CustomerDto>(`/api/customer/${id}`, {
      method: "PUT",
      body: dto,
      token,
    });
  },
  remove(id: number, token: string) {
    return apiFetch<void>(`/api/customer/${id}`, {
      method: "DELETE",
      token,
    });
  },
};
