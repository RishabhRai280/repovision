import { writable } from "svelte/store"

export interface UserPreferences {
  itemsPerPage: number
  defaultView: "stats" | "interactive" | "timeline" | "files" | "branches" | "contributors"
  autoRefresh: boolean
  refreshInterval: number
  compactMode: boolean
  showAnimations: boolean
  notificationsEnabled: boolean
  recentSearches: string[]
  favoriteRepositories: string[]
  dataRetention: "week" | "month" | "year" | "all"
}

const defaultPreferences: UserPreferences = {
  itemsPerPage: 50,
  defaultView: "stats",
  autoRefresh: false,
  refreshInterval: 30000,
  compactMode: false,
  showAnimations: true,
  notificationsEnabled: true,
  recentSearches: [],
  favoriteRepositories: [],
  dataRetention: "month",
}

function createPreferencesStore() {
  const { subscribe, set, update } = writable<UserPreferences>(defaultPreferences)

  return {
    subscribe,
    set,
    update,
    load: () => {
      if (typeof window !== "undefined") {
        const stored = localStorage.getItem("userPreferences")
        if (stored) {
          try {
            const prefs = JSON.parse(stored)
            set({ ...defaultPreferences, ...prefs })
          } catch (e) {
            console.error("Failed to load preferences:", e)
          }
        }
      }
    },
    save: (prefs: UserPreferences) => {
      if (typeof window !== "undefined") {
        localStorage.setItem("userPreferences", JSON.stringify(prefs))
      }
      set(prefs)
    },
    addRecentSearch: (query: string) => {
      update((prefs) => {
        const updated = [query, ...prefs.recentSearches.filter((s) => s !== query)].slice(0, 10)
        return { ...prefs, recentSearches: updated }
      })
    },
    addFavoriteRepository: (url: string) => {
      update((prefs) => {
        const updated = [...new Set([url, ...prefs.favoriteRepositories])]
        return { ...prefs, favoriteRepositories: updated }
      })
    },
    removeFavoriteRepository: (url: string) => {
      update((prefs) => ({
        ...prefs,
        favoriteRepositories: prefs.favoriteRepositories.filter((r) => r !== url),
      }))
    },
    reset: () => set(defaultPreferences),
  }
}

export const preferences = createPreferencesStore()
