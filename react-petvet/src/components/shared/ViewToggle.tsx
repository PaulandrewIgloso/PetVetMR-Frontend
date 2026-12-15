import { LayoutGrid, List } from "lucide-react"
import type { ViewMode } from "./useViewMode"

interface ViewToggleProps {
  value: ViewMode
  onChange: (mode: ViewMode) => void
}

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <div
      className="flex h-11 shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
      role="group"
      aria-label="View mode"
    >
      <button
        type="button"
        onClick={() => onChange("card")}
        aria-label="Card View"
        aria-pressed={value === "card"}
        title="Card View"
        className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${
          value === "card"
            ? "bg-gradient-to-r from-teal-700 to-teal-600 text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <LayoutGrid className="h-4 w-4" />
        <span className="hidden sm:inline">Card View</span>
      </button>
      <button
        type="button"
        onClick={() => onChange("list")}
        aria-label="List View"
        aria-pressed={value === "list"}
        title="List View"
        className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${
          value === "list"
            ? "bg-gradient-to-r from-teal-700 to-teal-600 text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-50"
        }`}
      >
        <List className="h-4 w-4" />
        <span className="hidden sm:inline">List View</span>
      </button>
    </div>
  )
}
