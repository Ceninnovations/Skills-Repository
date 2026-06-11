import { defineStore } from 'pinia';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as AdminUser | null,
    accessToken: '' as string,
    refreshToken: '' as string,
    ready: false,
  }),
  getters: {
    isAuthenticated: (s) => !!s.accessToken,
    canPublish: (s) => ['super_admin', 'admin'].includes(s.user?.role || ''),
  },
  actions: {
    /** Restore tokens from localStorage (client only). */
    init() {
      if (this.ready || !import.meta.client) return;
      this.accessToken = localStorage.getItem('accessToken') || '';
      this.refreshToken = localStorage.getItem('refreshToken') || '';
      const u = localStorage.getItem('user');
      this.user = u ? JSON.parse(u) : null;
      this.ready = true;
    },
    persist() {
      if (!import.meta.client) return;
      localStorage.setItem('accessToken', this.accessToken);
      localStorage.setItem('refreshToken', this.refreshToken);
      if (this.user) localStorage.setItem('user', JSON.stringify(this.user));
    },
    async login(email: string, password: string) {
      const base = useRuntimeConfig().public.apiBase;
      const res = await $fetch<{ user: AdminUser; accessToken: string; refreshToken: string }>(
        `${base}/api/admin/auth/login`,
        { method: 'POST', body: { email, password } },
      );
      this.user = res.user;
      this.accessToken = res.accessToken;
      this.refreshToken = res.refreshToken;
      this.persist();
      return res.user;
    },
    async logout() {
      const base = useRuntimeConfig().public.apiBase;
      try {
        await $fetch(`${base}/api/admin/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${this.accessToken}` },
        });
      } catch {
        /* ignore */
      }
      this.user = null;
      this.accessToken = '';
      this.refreshToken = '';
      if (import.meta.client) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
      }
    },
  },
});
