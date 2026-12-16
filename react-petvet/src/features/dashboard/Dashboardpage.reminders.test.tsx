import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import DashboardPage from "./Dashboardpage"
import { vaccinationsService } from "@/services/vaccinations/vaccinations.service"
import { petsService } from "@/services/pets/pets.service"
import { medicalRecordsService } from "@/services/medicalRecords/medicalRecords.service"
import { appointmentsService } from "@/services/appointments/appointments.service"
import { documentsService } from "@/services/documents/documents.service"
import type { VaccinationReadDto } from "@/services/vaccinations/vaccinations.dtos"
import type { PetReadDto } from "@/services/pets/pets.dtos"

vi.mock("@/components/layout/Appshell", async () => {
  const React = await import("react")
  return {
    AppShell: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  }
})

vi.mock("@/services/pets/pets.service", () => ({
  petsService: { getAll: vi.fn(), getPhotoBlob: vi.fn(), create: vi.fn() },
}))

vi.mock("@/services/medicalRecords/medicalRecords.service", () => ({
  medicalRecordsService: { getAll: vi.fn() },
}))

vi.mock("@/services/vaccinations/vaccinations.service", () => ({
  vaccinationsService: { getAll: vi.fn(), create: vi.fn() },
}))

vi.mock("@/services/appointments/appointments.service", () => ({
  appointmentsService: { getAll: vi.fn(), create: vi.fn(), update: vi.fn() },
}))

vi.mock("@/services/documents/documents.service", () => ({
  documentsService: { getAll: vi.fn(), upload: vi.fn(), download: vi.fn(), update: vi.fn(), remove: vi.fn() },
}))

function daysFromNow(days: number) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const pet = {
  petID: 9,
  name: "bing",
  ownerName: "paulandrew igloso",
  photoPath: null,
  breed: "Labrador",
  species: "Dog",
  gender: "M",
  dateOfBirth: null,
  createdAt: "2026-01-01T00:00:00",
} as unknown as PetReadDto

const rabies: VaccinationReadDto = {
  vaccinationID: 1,
  petID: 9,
  petName: "bing",
  vaccineType: "Rabies",
  vaccinationDate: daysFromNow(-400),
  batchNumber: null,
  nextDueDate: daysFromNow(-5),
  administeredByUserID: 1,
  administeredByName: "paulandrew igloso",
  notes: null,
  createdAt: daysFromNow(-400),
}

const antiRabies: VaccinationReadDto = {
  ...rabies,
  vaccinationID: 2,
  vaccineType: "Anti-Rabies",
  nextDueDate: daysFromNow(10),
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(petsService.getAll).mockResolvedValue([pet])
  vi.mocked(medicalRecordsService.getAll).mockResolvedValue([])
  vi.mocked(vaccinationsService.getAll).mockResolvedValue([rabies, antiRabies])
  vi.mocked(appointmentsService.getAll).mockResolvedValue([])
  vi.mocked(documentsService.getAll).mockResolvedValue([])
})

afterEach(() => cleanup())

describe("vaccine reminder links", () => {
  it("links overdue and due-soon reminders to that pet's profile with its vaccine", async () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>,
    )

    const overdueLink = await screen.findByRole("link", { name: /^bing Rabies/ })
    const dueSoonLink = screen.getByRole("link", { name: /^bing Anti-Rabies/ })

    expect(overdueLink.getAttribute("href")).toBe("/pets?petId=9&vaccineId=1")
    expect(dueSoonLink.getAttribute("href")).toBe("/pets?petId=9&vaccineId=2")
    expect(overdueLink.className).toContain("cursor-pointer")
    expect(overdueLink.className).toContain("hover:bg-")
  })
})
