import { create } from 'zustand'
import type { User } from '../types/models'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User | null) => void
  setAuthenticated: (isAuthenticated: boolean) => void
  setLoading: (isLoading: boolean) => void
  logout: () => void
  initAuth: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  
  setUser: (user) => set({ user }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setLoading: (isLoading) => set({ isLoading }),
  
  logout: () => {
    // Clear local storage
    localStorage.removeItem('auth_token')
    set({ user: null, isAuthenticated: false })
  },
  
  initAuth: () => {
    // Check for existing token on app startup
    const token = localStorage.getItem('auth_token')
    if (token) {
      set({ isLoading: true })
      // Token will be validated by Apollo Client
      // User data will be loaded via GraphQL query
    }
  },
}))
