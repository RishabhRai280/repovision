import { writable } from "svelte/store"

export type Theme = "light" | "dark" | "ocean" | "forest" | "sunset" | "midnight"
export type ColorScheme = "auto" | "light" | "dark"

interface ThemeConfig {
  name: Theme
  label: string
  colors: {
    primary: string
    accent: string
    background: string
    foreground: string
  }
}

const THEME_CONFIGS: Record<Theme, ThemeConfig> = {
  light: {
    name: "light",
    label: "Light",
    colors: {
      primary: "12 100% 50%",
      accent: "280 85% 55%",
      background: "0 0% 100%",
      foreground: "0 0% 3%",
    },
  },
  dark: {
    name: "dark",
    label: "Dark",
    colors: {
      primary: "12 100% 60%",
      accent: "280 85% 65%",
      background: "0 0% 3.6%",
      foreground: "0 0% 98%",
    },
  },
  ocean: {
    name: "ocean",
    label: "Ocean",
    colors: {
      primary: "200 100% 50%",
      accent: "180 100% 50%",
      background: "210 40% 8%",
      foreground: "210 40% 98%",
    },
  },
  forest: {
    name: "forest",
    label: "Forest",
    colors: {
      primary: "120 60% 45%",
      accent: "80 70% 50%",
      background: "120 30% 10%",
      foreground: "120 30% 95%",
    },
  },
  sunset: {
    name: "sunset",
    label: "Sunset",
    colors: {
      primary: "20 100% 55%",
      accent: "340 100% 60%",
      background: "20 40% 12%",
      foreground: "20 40% 95%",
    },
  },
  midnight: {
    name: "midnight",
    label: "Midnight",
    colors: {
      primary: "260 100% 60%",
      accent: "300 100% 70%",
      background: "260 30% 5%",
      foreground: "260 30% 98%",
    },
  },
}

function createThemeStore() {
  const { subscribe, set, update } = writable<Theme>("dark")
  const colorScheme = writable<ColorScheme>("auto")

  return {
    subscribe,
    set,
    update,
    setTheme: (theme: Theme) => set(theme),
    toggleTheme: () =>
      update((current) => {
        const themes: Theme[] = ["light", "dark", "ocean", "forest", "sunset", "midnight"]
        const currentIndex = themes.indexOf(current)
        return themes[(currentIndex + 1) % themes.length]
      }),
    getConfig: (theme: Theme) => THEME_CONFIGS[theme],
    getAllThemes: () => Object.values(THEME_CONFIGS),
    setColorScheme: (scheme: ColorScheme) => colorScheme.set(scheme),
  }
}

export const theme = createThemeStore()
export const colorScheme = writable<ColorScheme>("auto")

export function initializeTheme() {
  if (typeof window === "undefined") return

  const storedTheme = localStorage.getItem("theme") as Theme | null
  const storedColorScheme = localStorage.getItem("colorScheme") as ColorScheme | null

  if (storedColorScheme) {
    colorScheme.set(storedColorScheme)
  }

  if (storedTheme && Object.keys(THEME_CONFIGS).includes(storedTheme)) {
    theme.set(storedTheme)
  } else {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    theme.set(prefersDark ? "dark" : "light")
  }

  // Listen for system preference changes
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    const scheme = localStorage.getItem("colorScheme") as ColorScheme | null
    if (scheme === "auto") {
      theme.set(e.matches ? "dark" : "light")
    }
  })
}

export function applyTheme(selectedTheme: Theme) {
  if (typeof document === "undefined") return

  const config = THEME_CONFIGS[selectedTheme]
  const root = document.documentElement

  // Apply CSS variables
  root.style.setProperty("--primary", config.colors.primary)
  root.style.setProperty("--accent", config.colors.accent)
  root.style.setProperty("--background", config.colors.background)
  root.style.setProperty("--foreground", config.colors.foreground)

  // Update class
  root.classList.remove(...Object.keys(THEME_CONFIGS))
  root.classList.add(selectedTheme)

  // Persist
  localStorage.setItem("theme", selectedTheme)
  theme.set(selectedTheme)
}
