'use client'

import { create } from 'zustand'

interface AuthStore {
  token: string | null
  userId: string | null
  username: string | null
  isLoggedIn: boolean
  login: (token: string, userId: string, username: string) => void
  logout: () => void
  hydrate: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  token: null,
  userId: null,
  username: null,
  isLoggedIn: false,

  login: (token, userId, username) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ai_nexus_token', token)
      localStorage.setItem('ai_nexus_user_id', userId)
      localStorage.setItem('ai_nexus_username', username)
    }
    set({ token, userId, username, isLoggedIn: true })
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('ai_nexus_token')
      localStorage.removeItem('ai_nexus_user_id')
      localStorage.removeItem('ai_nexus_username')
    }
    set({ token: null, userId: null, username: null, isLoggedIn: false })
  },

  hydrate: () => {
    if (typeof window === 'undefined') return
    const token = localStorage.getItem('ai_nexus_token')
    const userId = localStorage.getItem('ai_nexus_user_id')
    const username = localStorage.getItem('ai_nexus_username')
    if (token && userId && username) {
      set({ token, userId, username, isLoggedIn: true })
    }
  },
}))
