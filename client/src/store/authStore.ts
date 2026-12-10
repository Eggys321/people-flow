import type { User } from '@people-flow/shared';
import { create } from 'zustand';
import { authService } from '@/services/authService';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: authService.getSession()?.user ?? null,
  isAuthenticated: authService.getSession() !== null,
  setUser: (user) => set({ user, isAuthenticated: user !== null }),
  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false });
  },
}));
