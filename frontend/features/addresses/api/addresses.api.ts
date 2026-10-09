import { api } from "@/lib/api";
import { AddressListResponse, AddressResponse } from "../types/address.types";

export interface AddressInput {
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
  latitude?: number;
  longitude?: number;
}

export const listAddresses = () => api.get<AddressListResponse>("/addresses");

export const createAddress = (data: AddressInput) =>
  api.post<AddressResponse>("/addresses", data);

export const updateAddress = (id: string, data: Partial<AddressInput>) =>
  api.patch<AddressResponse>(`/addresses/${id}`, data);

export const deleteAddress = (id: string) =>
  api.del<{ success: boolean; message: string }>(`/addresses/${id}`);
