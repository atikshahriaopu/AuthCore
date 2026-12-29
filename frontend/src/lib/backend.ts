import "server-only";

const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8080";

export type User = { id: number; userName: string; email: string };

export type BackendError = {
  message?: string;
  fieldErrors?: Record<string, string>;
};

/** Rejects if the backend is unreachable or takes longer than 10 seconds. */
export function backend(path: string, init: RequestInit = {}) {
  return fetch(`${BACKEND_URL}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
}

export function postJson(path: string, body: unknown) {
  return backend(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
