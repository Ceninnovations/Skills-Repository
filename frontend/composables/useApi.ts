/**
 * Thin wrapper around $fetch that points at the NestJS API and attaches the
 * admin access token (when present) for protected routes.
 */
export function useApi() {
  const config = useRuntimeConfig();
  const base = config.public.apiBase;

  function authHeaders(): Record<string, string> {
    if (import.meta.client) {
      const token = localStorage.getItem('accessToken');
      if (token) return { Authorization: `Bearer ${token}` };
    }
    return {};
  }

  return {
    get: <T>(path: string, opts: Record<string, unknown> = {}) =>
      $fetch<T>(`${base}${path}`, { headers: authHeaders(), ...opts }),
    post: <T>(path: string, body?: unknown, opts: Record<string, unknown> = {}) =>
      $fetch<T>(`${base}${path}`, { method: 'POST', body, headers: authHeaders(), ...opts }),
    patch: <T>(path: string, body?: unknown, opts: Record<string, unknown> = {}) =>
      $fetch<T>(`${base}${path}`, { method: 'PATCH', body, headers: authHeaders(), ...opts }),
    del: <T>(path: string, opts: Record<string, unknown> = {}) =>
      $fetch<T>(`${base}${path}`, { method: 'DELETE', headers: authHeaders(), ...opts }),
  };
}
