/**
 * Client de l'API Diaspora ID, appelée par le relais same-origin /api (voir next.config.ts).
 *
 * Écritures : le jeton CSRF est relu dans le cookie XSRF-TOKEN et renvoyé en en-tête, comme le
 * back-end l'attend (BE-A11). S'il n'existe pas encore, une lecture préalable le fait déposer.
 *
 * Nommage : l'API parle snake_case (`first_name`, `dcj_id`), le front camelCase. La conversion se fait
 * ici, une fois pour toutes, dans les deux sens — y compris le `field` des erreurs de validation, pour
 * que chaque formulaire retrouve ses propres noms de champs.
 */

const toSnake = (key: string) => key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
const toCamel = (key: string) => key.replace(/_([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());

function convertKeys(value: unknown, convert: (key: string) => string): unknown {
  if (Array.isArray(value)) return value.map((item) => convertKeys(item, convert));
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [convert(key), convertKeys(item, convert)]),
    );
  }
  return value;
}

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
  if (response.ok) return { ok: true, data: convertKeys(body, toCamel) as T };
  return {
    ok: false,
    error: {
      code: body?.code ?? `HTTP_${response.status}`,
      message: body?.message ?? "",
      details: Array.isArray(body?.details)
        ? body.details.map((detail: ApiErrorDetail) => ({
            ...detail,
            field: detail.field ? toCamel(detail.field) : detail.field,
          }))
        : [],
      status: response.status,
      retryAfter: Number(response.headers.get("Retry-After")) || undefined,
    },
  };
}

async function send<T>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  payload: unknown,
  locale?: string,
): Promise<ApiResult<T>> {
  try {
    const token = await ensureCsrfToken();
    // Un fichier part tel quel : le navigateur pose lui-même le type et la frontière multipart.
    const file = payload instanceof FormData;
    const response = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: {
        ...(file ? {} : { "Content-Type": "application/json" }),
        ...(token ? { "X-XSRF-TOKEN": token } : {}),
        ...(locale ? { "Accept-Language": locale } : {}),
      },
      ...(payload === undefined ? {} : { body: file ? payload : JSON.stringify(convertKeys(payload, toSnake)) }),
    });
    return parse<T>(response);
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}

export function apiPost<T>(path: string, payload: unknown, locale?: string): Promise<ApiResult<T>> {
  return send<T>("POST", path, payload, locale);
}

export function apiPut<T>(path: string, payload: unknown, locale?: string): Promise<ApiResult<T>> {
  return send<T>("PUT", path, payload, locale);
}

export function apiPatch<T>(path: string, payload: unknown, locale?: string): Promise<ApiResult<T>> {
  return send<T>("PATCH", path, payload, locale);
}

export function apiDelete<T = null>(path: string): Promise<ApiResult<T>> {
  return send<T>("DELETE", path, undefined);
}

export async function apiGet<T>(path: string, locale?: string): Promise<ApiResult<T>> {
  try {
    return await parse<T>(
      await fetch(`/api${path}`, {
        credentials: "same-origin",
        ...(locale ? { headers: { "Accept-Language": locale } } : {}),
      }),
    );
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
}
