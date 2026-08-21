import { api } from "@/lib/api";
import { GlobalSearchResults } from "../types/search.types";

export const globalSearch = (q: string) =>
  api.get<{ success: boolean; data: GlobalSearchResults }>(
    `/search?q=${encodeURIComponent(q)}`
  );
