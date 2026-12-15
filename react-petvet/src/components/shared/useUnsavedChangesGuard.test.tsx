import { afterEach, describe, expect, it, vi } from "vitest"
import { useState } from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { useUnsavedChangesGuard } from "./useUnsavedChangesGuard"

function Harness({ onClose, initialName = "" }: { onClose: () => void; initialName?: string }) {
  const [name, setName] = useState(initialName)
  const { requestClose, dialog } = useUnsavedChangesGuard({ name }, true)

  return (
    <div>
      <input
        aria-label="Pet name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <button onClick={() => requestClose(onClose)}>Close</button>
      {dialog}
    </div>
  )
}

afterEach(() => cleanup())

describe("useUnsavedChangesGuard", () => {
  it("closes immediately when there are no unsaved changes", () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} initialName="Buddy" />)

    fireEvent.click(screen.getByRole("button", { name: "Close" }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(/unsaved changes/i)).toBeNull()
  })

  it("warns on close with unsaved changes; Keep Editing preserves input, Discard closes", () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)

    fireEvent.change(screen.getByLabelText("Pet name"), { target: { value: "Buddy" } })
    fireEvent.click(screen.getByRole("button", { name: "Close" }))

    expect(
      screen.getByText("You have unsaved changes. Are you sure you want to leave?"),
    ).toBeTruthy()
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Keep Editing" }))
    expect(screen.queryByText(/unsaved changes\. are you sure/i)).toBeNull()
    expect((screen.getByLabelText("Pet name") as HTMLInputElement).value).toBe("Buddy")
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    fireEvent.click(screen.getByRole("button", { name: "Discard Changes" }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("warns on browser refresh only when there are unsaved changes", () => {
    render(<Harness onClose={vi.fn()} />)

    const cleanEvent = new Event("beforeunload", { cancelable: true })
    window.dispatchEvent(cleanEvent)
    expect(cleanEvent.defaultPrevented).toBe(false)

    fireEvent.change(screen.getByLabelText("Pet name"), { target: { value: "Buddy" } })

    const dirtyEvent = new Event("beforeunload", { cancelable: true })
    window.dispatchEvent(dirtyEvent)
    expect(dirtyEvent.defaultPrevented).toBe(true)
  })
})
