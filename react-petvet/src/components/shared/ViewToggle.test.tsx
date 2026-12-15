import { afterEach, describe, expect, it } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { ViewToggle } from "./ViewToggle"
import { useViewMode, type ViewMode } from "./useViewMode"

function ToggleHarness({
  moduleKey,
  defaultMode,
  onModeChange,
}: {
  moduleKey: string
  defaultMode: ViewMode
  onModeChange?: (mode: ViewMode) => void
}) {
  const { viewMode, setViewMode } = useViewMode(moduleKey, defaultMode)

  return (
    <div>
      <span>{viewMode}</span>
      <ViewToggle
        value={viewMode}
        onChange={(mode) => {
          setViewMode(mode)
          onModeChange?.(mode)
        }}
      />
    </div>
  )
}

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe("view mode toggle", () => {
  it("uses the module default when nothing is stored", () => {
    render(<ToggleHarness moduleKey="pets" defaultMode="card" />)
    expect(screen.getByText("card")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Card View" }).getAttribute("aria-pressed")).toBe("true")
  })

  it("persists the selected mode per module in browser storage", () => {
    const first = render(<ToggleHarness moduleKey="documents" defaultMode="card" />)
    fireEvent.click(screen.getByRole("button", { name: "List View" }))
    expect(screen.getByText("list")).toBeTruthy()
    expect(localStorage.getItem("view-mode:documents")).toBe("list")
    first.unmount()

    render(<ToggleHarness moduleKey="documents" defaultMode="card" />)
    expect(screen.getByText("list")).toBeTruthy()

    cleanup()
    render(<ToggleHarness moduleKey="pets" defaultMode="card" />)
    expect(screen.getByText("card")).toBeTruthy()
  })

  it("falls back to the default when the stored value is invalid", () => {
    localStorage.setItem("view-mode:pets", "banana")
    render(<ToggleHarness moduleKey="pets" defaultMode="list" />)
    expect(screen.getByText("list")).toBeTruthy()
  })
})
