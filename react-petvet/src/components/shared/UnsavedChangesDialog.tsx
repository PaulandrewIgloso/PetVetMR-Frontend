interface UnsavedChangesDialogProps {
  onKeepEditing: () => void
  onDiscardChanges: () => void
}

export function UnsavedChangesDialog({ onKeepEditing, onDiscardChanges }: UnsavedChangesDialogProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold" style={{ color: "#000000" }}>
          Unsaved Changes
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          You have unsaved changes. Are you sure you want to leave?
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onKeepEditing}
            className="h-11 flex-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Keep Editing
          </button>
          <button
            onClick={onDiscardChanges}
            className="h-11 flex-1 rounded-lg bg-red-600 text-sm font-semibold text-white hover:bg-red-700"
          >
            Discard Changes
          </button>
        </div>
      </div>
    </div>
  )
}
