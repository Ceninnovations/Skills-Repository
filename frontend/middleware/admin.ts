/**
 * Protects /admin/* routes. Client-side (the token lives in localStorage).
 * Redirects unauthenticated users to the login page.
 */
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return;
  const auth = useAuthStore();
  auth.init();
  if (to.path !== '/admin/login' && !auth.isAuthenticated) {
    return navigateTo('/admin/login');
  }
  if (to.path === '/admin/login' && auth.isAuthenticated) {
    return navigateTo('/admin');
  }
});
