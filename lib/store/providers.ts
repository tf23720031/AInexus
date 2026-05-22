import { create } from 'zustand'
import type { ConfiguredProvider, ProviderStatus } from '@/types'

const STORAGE_KEY = 'ai_nexus_providers'

function loadFromStorage(): ConfiguredProvider[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ConfiguredProvider[]) : []
  } catch {
    return []
  }
}

function saveToStorage(providers: ConfiguredProvider[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(providers))
}

interface ProvidersStore {
  providers: ConfiguredProvider[]
  addProvider: (provider: ConfiguredProvider) => void
  removeProvider: (id: string) => void
  updateProviderStatus: (id: string, status: ProviderStatus, errorMessage?: string) => void
  getOnlineProviders: () => ConfiguredProvider[]
  hydrate: () => void
}

export const useProvidersStore = create<ProvidersStore>((set, get) => ({
  providers: [],

  addProvider: (provider) => {
    set((state) => {
      const next = [...state.providers, provider]
      saveToStorage(next)
      return { providers: next }
    })
  },

  removeProvider: (id) => {
    set((state) => {
      const next = state.providers.filter((p) => p.id !== id)
      saveToStorage(next)
      return { providers: next }
    })
  },

  updateProviderStatus: (id, status, errorMessage?) => {
    set((state) => {
      const next = state.providers.map((p) =>
        p.id === id
          ? { ...p, status, errorMessage: status === 'error' ? errorMessage : undefined }
          : p
      )
      saveToStorage(next)
      return { providers: next }
    })
  },

  getOnlineProviders: () => get().providers.filter((p) => p.status === 'online'),

  hydrate: () => {
    const loaded = loadFromStorage()
    if (loaded.length > 0) {
      set({ providers: loaded.map((p) => ({ ...p, status: 'offline' })) })
    }
  },
}))
