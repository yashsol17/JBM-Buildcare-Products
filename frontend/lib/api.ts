// Single source of truth for the API base URL — other modules that need to
// build a direct link (file downloads, export URLs) import this rather than
// re-reading NEXT_PUBLIC_API_URL themselves, so the fallback can't drift out
// of sync between files.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

export class ApiError extends Error {
  status: number;
  code?: string;
  /** Per-field messages from a failed Zod validation (see errorHandler.ts on
   *  the backend) — e.g. { contactPhone: ["Enter a 10-digit mobile number"] }.
   *  Undefined for anything that isn't a validation failure. */
  fieldErrors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code?: string,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

/**
 * "Validation failed" alone doesn't tell anyone what to fix. Where the
 * backend rejected the request for a specific field reason, this surfaces
 * that reason instead of the generic message; every other kind of error
 * (a 404, a business-rule AppError) still just shows its own message.
 */
export const describeApiError = (err: unknown, fallback = "Something went wrong"): string => {
  if (err instanceof ApiError) {
    if (err.fieldErrors) {
      const messages = Object.values(err.fieldErrors).flat().filter(Boolean);
      if (messages.length > 0) return messages.join(" ");
    }
    return err.message || fallback;
  }
  return fallback;
};

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

/**
 * The backend rotates the refresh token on every use — deletes the old
 * session, issues a new one. A page that fires several requests at once
 * (e.g. the admin dashboard's summary/report cards) would otherwise have
 * every one of them race to refresh independently the moment the access
 * token expires: only the first actually succeeds, and the rest see their
 * refresh token already consumed and get "Session expired". Sharing one
 * in-flight refresh across all callers means everyone waits for the same
 * result instead of racing each other.
 */
let refreshInFlight: Promise<boolean> | null = null;

const refreshAccessToken = (): Promise<boolean> => {
  if (!refreshInFlight) {
    refreshInFlight = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }

  return refreshInFlight;
};

async function handleResponse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      body.message ?? "Something went wrong",
      res.status,
      body.code,
      body.errors
    );
  }

  return body as T;
}

async function request<T>(
  path: string,
  options: RequestOptions = {},
  allowRefresh = true
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 401 && allowRefresh && path !== "/auth/refresh") {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      return request<T>(path, options, false);
    }
  }

  return handleResponse<T>(res);
}

async function uploadRequest<T>(
  path: string,
  formData: FormData,
  allowRefresh = true
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (res.status === 401 && allowRefresh) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      return uploadRequest<T>(path, formData, false);
    }
  }

  return handleResponse<T>(res);
}

export const api = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  upload: <T>(path: string, formData: FormData) =>
    uploadRequest<T>(path, formData),
};
