import { api } from "@/lib/api";
import { Lead, LeadDetail, LeadSource, LeadStatus, PossibleDuplicate } from "../types/lead.types";

const buildQuery = (params: object) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [string, string | number | boolean | undefined][]) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export interface LeadInput {
  name: string;
  phone?: string;
  email?: string;
  companyName?: string;
  source?: LeadSource;
  notes?: string;
  assignedToId?: string;
}

export interface UpdateLeadInput extends Partial<LeadInput> {
  status?: LeadStatus;
  lostReason?: string;
}

export const createLead = (data: LeadInput) =>
  api.post<{ success: boolean; data: { lead: Lead; possibleDuplicate: PossibleDuplicate | null } }>(
    "/leads",
    data
  );

export interface ListLeadsParams {
  status?: LeadStatus;
  search?: string;
  assignedToId?: string;
  mine?: boolean;
  page?: number;
  limit?: number;
}

export const listLeads = (params: ListLeadsParams = {}) =>
  api.get<{ success: boolean; data: { items: Lead[]; total: number; page: number; limit: number } }>(
    `/leads${buildQuery(params)}`
  );

export const getLead = (id: string) =>
  api.get<{ success: boolean; data: { lead: LeadDetail } }>(`/leads/${id}`);

export const updateLead = (id: string, data: UpdateLeadInput) =>
  api.patch<{ success: boolean; data: { lead: Lead } }>(`/leads/${id}`, data);

export const convertLead = (id: string, userId: string) =>
  api.post<{ success: boolean; data: { lead: Lead } }>(`/leads/${id}/convert`, { userId });

export interface ImportLeadsResult {
  imported: number;
  skipped: { row: number; reason: string }[];
}

export const importLeads = (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  return api.upload<{ success: boolean; data: ImportLeadsResult }>("/leads/import", formData);
};
