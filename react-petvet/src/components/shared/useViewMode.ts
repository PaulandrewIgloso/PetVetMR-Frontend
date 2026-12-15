import { useState } from "react"

export type ViewMode = "card" | "list"

function storageKeyFor(moduleKey: string) {
  return `view-mode:${moduleKey}`
}

export function useViewMode(moduleKey: string, defaultMode: ViewMode) {
  const [viewMode, setViewModeState] = useState<ViewMode>(() => {
    try {
      const stored = localStorage.getItem(storageKeyFor(moduleKey))
      return stored === "card" || stored === "list" ? stored : defaultMode
    } catch {
      return defaultMode
    }
  })

  const setViewMode = (mode: ViewMode) => {
    setViewModeState(mode)
    try {
      localStorage.setItem(storageKeyFor(moduleKey), mode)
    } catch {
      // Storage can be unavailable (e.g. private browsing); the in-memory
      // selection for this session still applies.
    }
  }

  return { viewMode, setViewMode } as const
}
