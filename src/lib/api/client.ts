/**
 * Client de l'API Diaspora ID, appelée par le relais same-origin /api (voir next.config.ts).
 *
 * Écritures : le jeton CSRF est relu dans le cookie XSRF-TOKEN et renvoyé en en-tête, comme le
 * back-end l'attend (BE-A11). S'il n'existe pas encore, une lecture préalable le fait déposer.
 */

export type ApiErrorDetail = { field: string | null; issue: string };
export type ApiError = {
  code: string;
  message: string;
  details: ApiErrorDetail[];
  status: number;
  /** Secondes avant de pouvoir réessayer (en-tête Retry-After), pour un verrouillage. */
  retryAfter?: number;
};

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

const NETWORK_ERROR: ApiError = { code: "NETWORK", message: "", details: [], status: 0 };

function readCsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCsrfToken();
  if (existing) return existing;
  // N'importe quelle lecture fait déposer le cookie par Spring Security.
  await fetch("/api/v1/sessions/current", { credentials: "same-origin" }).catch(() => undefined);
  return readCsrfToken();
}

async function parse<T>(response: Response): Promise<ApiResult<T>> {
  const body = await response.json().catch(() => null);
  if (response.ok) return { ok: true, data: body as T };
  return {
    ok: false,
    error: {
      code: body?.code ?? `HTTP_${response.status}`,
      message: body?.message ?? "",
      details: Array.isArray(body?.details) ? body.details : [],
      status: response.status,
      retryAfter: Number(response.headers.get("Retry-After")) || undefined,
    },
  };
}

async function send<T>(
  method: "POST" | "DELETE",
  path: string,
  payload: unknown,
  locale?: string,
): Promise<ApiResult<T>> {
  try {
    const token = await ensureCsrfToken();
    const response = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { "X-XSRF-TOKEN": token } : {}),
        ...(locale ? { "Accept-Language": locale } : {}),
      },
      ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
    });
    return parse<T>(response);
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}

export function apiPost<T>(path: string, payload: unknown, locale?: string): Promise<ApiResult<T>> {
  return send<T>("POST", path, payload, locale);
}

export function apiDelete<T = null>(path: string): Promise<ApiResult<T>> {
  return send<T>("DELETE", path, undefined);
}

export async function apiGet<T>(path: string): Promise<ApiResult<T>> {
  try {
    return await parse<T>(await fetch(`/api${path}`, { credentials: "same-origin" }));
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}
