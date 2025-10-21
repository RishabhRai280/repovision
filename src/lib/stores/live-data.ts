import { writable, derived } from "svelte/store"

export interface LiveDataState {
  isPolling: boolean
  lastUpdate: Date | null
  updateCount: number
  hasUpdates: boolean
  pollingInterval: number
}

const defaultState: LiveDataState = {
  isPolling: false,
  lastUpdate: null,
  updateCount: 0,
  hasUpdates: false,
  pollingInterval: 30000,
}

function createLiveDataStore() {
  const { subscribe, set, update } = writable<LiveDataState>(defaultState)
  let pollingTimer: ReturnType<typeof setInterval> | null = null

  return {
    subscribe,
    startPolling: (callback: () => Promise<void>, interval = 30000) => {
      update((state) => ({ ...state, isPolling: true, pollingInterval: interval }))

      pollingTimer = setInterval(async () => {
        try {
          await callback()
          update((state) => ({
            ...state,
            lastUpdate: new Date(),
            updateCount: state.updateCount + 1,
            hasUpdates: true,
          }))
        } catch (error) {
          console.error("Polling error:", error)
        }
      }, interval)
    },
    stopPolling: () => {
      if (pollingTimer) {
        clearInterval(pollingTimer)
        pollingTimer = null
      }
      update((state) => ({ ...state, isPolling: false }))
    },
    markUpdatesRead: () => {
      update((state) => ({ ...state, hasUpdates: false }))
    },
    reset: () => set(defaultState),
  }
}

export const liveData = createLiveDataStore()

// Derived store for formatted last update time
export const lastUpdateFormatted = derived(liveData, ($liveData) => {
  if (!$liveData.lastUpdate) return "Never"

  const now = new Date()
  const diff = now.getTime() - $liveData.lastUpdate.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)

  if (seconds < 60) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return $liveData.lastUpdate.toLocaleDateString()
})
