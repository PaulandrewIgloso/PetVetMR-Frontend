import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import VaccinationsPage from "./Vaccinationspage"
import { vaccinationsService } from "@/services/vaccinations/vaccinations.service"
import { petsService } from "@/services/pets/pets.service"
import type { VaccinationReadDto } from "@/services/vaccinations/vaccinations.dtos"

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

vi.mock("@/services/vaccinations/vaccinations.service", () => ({
  vaccinationsService: { getAll: vi.fn(), create: vi.fn() },
}))

vi.mock("@/services/pets/pets.service", () => ({
  petsService: { getAll: vi.fn(), getPhotoBlob: vi.fn() },
}))

const rabies: VaccinationReadDto = {
  vaccinationID: 1,
  petID: 9,
  petName: "bing",
  vaccineType: "Rabies",
  vaccinationDate: "2026-07-21",
  batchNumber: null,
  nextDueDate: "2026-07-22",
  administeredByUserID: 1,
  administeredByName: "paulandrew igloso",
  notes: null,
  createdAt: "2026-07-21T00:00:00",
}

const antiRabies: VaccinationReadDto = {
  ...rabies,
  vaccinationID: 2,
  vaccineType: "Anti-Rabies",
  batchNumber: "B2",
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.setItem("view-mode:vaccinations", "card")
  vi.mocked(vaccinationsService.getAll).mockResolvedValue([rabies, antiRabies])
  vi.mocked(petsService.getAll).mockResolvedValue([])
})

afterEach(() => {
  cleanup()
  localStorage.clear()
})

describe("vaccination card dropdowns", () => {
  it("opens only the clicked card", async () => {
    render(<VaccinationsPage />)
    expect(await screen.findAllByText("bing")).toBeTruthy()

    const rabiesToggle = screen.getByRole("button", { name: /^bing Rabies/ })
    const antiRabiesToggle = screen.getByRole("button", { name: /^bing Anti-Rabies/ })
    expect(rabiesToggle.getAttribute("aria-expanded")).toBe("false")
    expect(antiRabiesToggle.getAttribute("aria-expanded")).toBe("false")

    fireEvent.click(rabiesToggle)
    expect(rabiesToggle.getAttribute("aria-expanded")).toBe("true")
    expect(antiRabiesToggle.getAttribute("aria-expanded")).toBe("false")

    fireEvent.click(antiRabiesToggle)
    expect(rabiesToggle.getAttribute("aria-expanded")).toBe("false")
    expect(antiRabiesToggle.getAttribute("aria-expanded")).toBe("true")
  })

  it("does not stretch closed cards to the height of an open sibling", async () => {
    const { container } = render(<VaccinationsPage />)
    expect(await screen.findAllByText("bing")).toBeTruthy()

    const cardGrid = container.querySelector(".items-start")
    expect(cardGrid).toBeTruthy()
  })
})
