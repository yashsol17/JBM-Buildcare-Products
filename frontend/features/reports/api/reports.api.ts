import { api } from "@/lib/api";
import {
  FrequentBuyer,
  ReportsSummary,
  TopProductsResult,
} from "../types/report.types";

export const getSummary = () =>
  api.get<{ success: boolean; data: ReportsSummary }>("/reports/summary");

export interface TopProductsParams {
  period: "month" | "year";
  year?: number;
  month?: number;
  limit?: number;
}

const buildQuery = (params: object) => {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [
    string,
    string | number | undefined,
  ][]) {
    if (value !== undefined) query.set(key, String(value));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
};

export const getTopProducts = (params: TopProductsParams) =>
  api.get<{ success: boolean; data: TopProductsResult }>(
    `/reports/top-products${buildQuery(params)}`
  );

export const getFrequentBuyers = (limit?: number) =>
  api.get<{ success: boolean; data: { buyers: FrequentBuyer[] } }>(
    `/reports/frequent-buyers${buildQuery({ limit })}`
  );
