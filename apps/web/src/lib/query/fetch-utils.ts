/**
 * Fetch con timeout y parse JSON seguro (performance + UX: no cuelgue indefinido).
 */

export async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit & { timeoutMs?: number } = {}) {
  const { timeoutMs = 12_000, ...rest } = init;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(input, { ...rest, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

export async function safeJsonFetch<T>(input: RequestInfo | URL, init?: RequestInit & { timeoutMs?: number }): Promise<T | null> {
  try {
    const res = await fetchWithTimeout(input, init);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function queryErrorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  return "Error desconocido";
}
