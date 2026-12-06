import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User { id: string; name: string; email: string; createdAt?: string; }
interface AuthState { user: User | null; token: string | null; isAuthenticated: boolean; setAuth: (user: User, token: string) => void; setToken: (token: string) => void; setUser: (user: User) => void; logout: () => void; }
export const useAuthStore = create<AuthState>()(persist((set) => ({
  user: null, token: null, isAuthenticated: false,
  setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
  setToken: (token) => set({ token, isAuthenticated: true }),
  setUser: (user) => set({ user }),
  logout: () => set({ user: null, token: null, isAuthenticated: false }),
}), { name: "paywatch-auth", partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }) }));
