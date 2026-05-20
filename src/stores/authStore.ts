import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'customer' | 'agent';
  createdAt: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password });
        // The API returns data wrapped in { success: true, data: { access_token, user } }
        const { access_token, user } = response.data.data;
        
        set({
          token: access_token,
          user,
          isAuthenticated: true,
        });
      },

      logout: () => {
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      fetchMe: async () => {
        const token = get().token;
        if (!token) return;

        try {
          const response = await axios.get(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const user = response.data.data;
          set({ user });
        } catch (error) {
          // If token expired/invalid, logout
          get().logout();
        }
      },
    }),
    {
      name: 'jastip-auth-storage',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
