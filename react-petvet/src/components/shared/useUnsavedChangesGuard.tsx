import { useEffect, useMemo, useState } from "react"
import { UnsavedChangesDialog } from "./UnsavedChangesDialog"

function serializeFormValues(values: Record<string, unknown>): string {
  return JSON.stringify(values, (_key, value) => {
    if (value instanceof File) {
      return { file: value.name, size: value.size, lastModified: value.lastModified }
    }
    if (value instanceof Date) return value.toISOString()
    return value
  })
}

export function useUnsavedChangesGuard(values: Record<string, unknown>, enabled: boolean) {
  const snapshot = useMemo(() => serializeFormValues(values), [values])
  const [baseline, setBaseline] = useState<string | null>(() => (enabled ? snapshot : null))
  const [pendingClose, setPendingClose] = useState<(() => void) | null>(null)
  const [prevEnabled, setPrevEnabled] = useState(enabled)

  // Capture the form as it was when the modal opened (empty for Add,
  // pre-filled for Edit) and reset once it closes.
  if (enabled !== prevEnabled) {
    setPrevEnabled(enabled)
    setBaseline(enabled ? snapshot : null)
    if (!enabled) setPendingClose(null)
  }

  const isDirty = enabled && baseline !== null && snapshot !== baseline

  // Warn on browser refresh / tab close while there are unsaved changes.
  useEffect(() => {
    if (!isDirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", handler)
    return () => window.removeEventListener("beforeunload", handler)
  }, [isDirty])

  const requestClose = (close: () => void) => {
    if (isDirty) {
      setPendingClose(() => close)
    } else {
      close()
    }
  }

  const dialog = pendingClose ? (
    <UnsavedChangesDialog
      onKeepEditing={() => setPendingClose(null)}
      onDiscardChanges={() => {
        const close = pendingClose
        setPendingClose(null)
        close()
      }}
    />
  ) : null

  return { isDirty, requestClose, dialog }
}
