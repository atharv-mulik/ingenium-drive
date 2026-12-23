import { create } from 'zustand';
import type { UserSummary } from '../types';

interface AuthState {
  token: string | null;
  user: UserSummary | null;
  setAuth: (token: string, user: UserSummary) => void;
  clearAuth: () => void;
  isStaff: () => boolean;
}

const storedToken = localStorage.getItem('ingenium_token');
const storedUser = localStorage.getItem('ingenium_user');

export const useAuthStore = create<AuthState>((set, get) => ({
  token: storedToken,
  user: storedUser ? JSON.parse(storedUser) : null,
  setAuth: (token, user) => {
    localStorage.setItem('ingenium_token', token);
    localStorage.setItem('ingenium_user', JSON.stringify(user));
    set({ token, user });
  },
  clearAuth: () => {
    localStorage.removeItem('ingenium_token');
    localStorage.removeItem('ingenium_user');
    set({ token: null, user: null });
  },
  isStaff: () => {
    const roles = get().user?.roles || [];
    return roles.some((r) => r === 'ADMIN' || r === 'SUPER_ADMIN' || r === 'SALES');
  },
}));
