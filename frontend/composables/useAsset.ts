/**
 * Resolves an asset/download path against the API host.
 * Imported skill ZIPs are stored as "/uploads/imported/..." (relative to the API),
 * so they must be prefixed with the API base to be reachable from the frontend.
 */
export function useAsset() {
  const base = useRuntimeConfig().public.apiBase;
  return (url?: string) => {
    if (!url) return '#';
    if (/^https?:\/\//.test(url)) return url;
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
  };
}
