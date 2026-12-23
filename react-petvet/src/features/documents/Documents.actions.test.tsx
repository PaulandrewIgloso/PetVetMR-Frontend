import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import DocumentsPage from "./Documentspage"
import { documentsService } from "@/services/documents/documents.service"
import { petsService } from "@/services/pets/pets.service"
import type { DocumentsReadDto } from "@/services/documents/documents.dtos"
import type { PetReadDto } from "@/services/pets/pets.dtos"

vi.mock("@/components/layout/Appshell", async () => {
  const React = await import("react")
  return {
    AppShell: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  }
})

vi.mock("@/services/auth/auth.service", () => ({
  useAuth: () => ({ isAdmin: true }),
}))

vi.mock("@/services/documents/documents.service", () => ({
  documentsService: {
    getAll: vi.fn(),
    upload: vi.fn(),
    download: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}))

vi.mock("@/services/pets/pets.service", () => ({
  petsService: {
    getAll: vi.fn(),
    getPhotoBlob: vi.fn(),
  },
}))

const doc: DocumentsReadDto = {
  documentID: 5,
  petID: 1,
  petName: "Buddy",
  fileName: "lab.pdf",
  filePath: "/files/lab.pdf",
  fileType: "application/pdf",
  description: "Blood test",
  documentType: "Lab Result",
  uploadedByUserID: 2,
  uploadedByName: "Paul",
  uploadedAt: "2026-01-01T00:00:00",
}

const getAllMock = vi.mocked(documentsService.getAll)
const updateMock = vi.mocked(documentsService.update)
const removeMock = vi.mocked(documentsService.remove)

beforeEach(() => {
  vi.clearAllMocks()
  getAllMock.mockResolvedValue([doc])
  updateMock.mockResolvedValue({ ...doc, description: "Updated report" })
  removeMock.mockResolvedValue(undefined)
  vi.mocked(petsService.getAll).mockResolvedValue([
    { petID: 1, name: "Buddy" },
  ] as unknown as PetReadDto[])
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe("document card actions", () => {
  it("edits a document from a pre-filled modal and updates the card", async () => {
    render(<DocumentsPage />)
    expect(await screen.findByText("Blood test")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /edit/i }))

    const descriptionInput = screen.getByDisplayValue("Blood test")
    fireEvent.change(descriptionInput, { target: { value: "Updated report" } })
    fireEvent.click(screen.getByRole("button", { name: /^save$/i }))

    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1))
    const [id, formData] = updateMock.mock.calls[0] as unknown as [number, FormData]
    expect(id).toBe(5)
    expect(formData.get("DocumentType")).toBe("Lab Result")
    expect(formData.get("Description")).toBe("Updated report")
    expect(formData.get("File")).toBeNull()

    expect(await screen.findByText("Updated report")).toBeTruthy()
    expect(await screen.findByText(/updated successfully/i)).toBeTruthy()
  })

  it("deletes a document after confirmation and shows a success notification", async () => {
    render(<DocumentsPage />)
    expect(await screen.findByText("Blood test")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }))
    expect(await screen.findByText("Are you sure you want to delete this document?")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /delete document/i }))

    await waitFor(() => expect(removeMock).toHaveBeenCalledWith(5))
    await waitFor(() => expect(screen.queryByText("Blood test")).toBeNull())
    expect(await screen.findByText(/deleted successfully/i)).toBeTruthy()
  })

  it("filters documents by description, type, or pet name as you type, and restores them when cleared", async () => {
    const other: DocumentsReadDto = {
      ...doc,
      documentID: 6,
      petID: 2,
      petName: "Mimi",
      fileName: "xray.png",
      description: "Chest X-ray",
      documentType: "Radiology",
    }
    getAllMock.mockResolvedValue([doc, other])
    render(<DocumentsPage />)
    expect(await screen.findByText("Blood test")).toBeTruthy()
    expect(screen.getByText("Chest X-ray")).toBeTruthy()

    const searchInput = screen.getByPlaceholderText(/search by description, type, or pet name/i)
    fireEvent.change(searchInput, { target: { value: "radiology" } })
    expect(screen.queryByText("Blood test")).toBeNull()
    expect(screen.getByText("Chest X-ray")).toBeTruthy()

    fireEvent.change(searchInput, { target: { value: "buddy" } })
    expect(screen.getByText("Blood test")).toBeTruthy()
    expect(screen.queryByText("Chest X-ray")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }))
    expect(screen.getByText("Blood test")).toBeTruthy()
    expect(screen.getByText("Chest X-ray")).toBeTruthy()
  })

  it("warns before discarding unsaved changes in the Upload Document modal", async () => {
    render(<DocumentsPage />)
    expect(await screen.findByText("Blood test")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /upload document/i }))
    const descriptionInput = screen.getByPlaceholderText(/blood test results/i)
    fireEvent.change(descriptionInput, { target: { value: "Unsaved description" } })

    fireEvent.click(screen.getByRole("button", { name: /^cancel$/i }))
    expect(screen.getByText("You have unsaved changes. Are you sure you want to leave?")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: "Keep Editing" }))
    expect((screen.getByPlaceholderText(/blood test results/i) as HTMLInputElement).value).toBe(
      "Unsaved description",
    )

    fireEvent.click(screen.getByRole("button", { name: /^cancel$/i }))
    fireEvent.click(screen.getByRole("button", { name: "Discard Changes" }))
    expect(screen.queryByPlaceholderText(/blood test results/i)).toBeNull()
  })

  it("keeps the document when deletion is cancelled", async () => {
    render(<DocumentsPage />)
    expect(await screen.findByText("Blood test")).toBeTruthy()

    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }))
    expect(await screen.findByText("Are you sure you want to delete this document?")).toBeTruthy()
    expect(
      (screen.getByRole("heading", { name: "Delete Document" }) as HTMLElement).style.color,
    ).toBe("rgb(0, 0, 0)")

    fireEvent.click(screen.getByRole("button", { name: /^cancel$/i }))

    expect(removeMock).not.toHaveBeenCalled()
    expect(screen.getByText("Blood test")).toBeTruthy()
    expect(screen.queryByText("Are you sure you want to delete this document?")).toBeNull()
  })
})
