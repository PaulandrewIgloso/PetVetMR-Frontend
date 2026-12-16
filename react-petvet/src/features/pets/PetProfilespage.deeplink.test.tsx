import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import PetProfilesPage from "./PetProfilespage"
import { petsService } from "@/services/pets/pets.service"
import { usersService } from "@/services/users/users.service"
import { medicalRecordsService } from "@/services/medicalRecords/medicalRecords.service"
import { vaccinationsService } from "@/services/vaccinations/vaccinations.service"
import { appointmentsService } from "@/services/appointments/appointments.service"
import { documentsService } from "@/services/documents/documents.service"
import type { PetReadDto } from "@/services/pets/pets.dtos"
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

vi.mock("@/services/pets/pets.service", () => ({
  petsService: { getAll: vi.fn(), getPhotoBlob: vi.fn(), create: vi.fn() },
}))

vi.mock("@/services/users/users.service", () => ({
  usersService: { getAll: vi.fn(), update: vi.fn() },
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

const pet = {
  petID: 9,
  name: "bing",
  ownerName: "paulandrew igloso",
  photoPath: null,
  breed: "Labrador",
  species: "Dog",
  gender: "M",
  dateOfBirth: null,
  color: null,
  microchipID: null,
  ownerUserID: 1,
  createdAt: "2026-01-01T00:00:00",
} as unknown as PetReadDto

const rabies: VaccinationReadDto = {
  vaccinationID: 1,
  petID: 9,
  petName: "bing",
  vaccineType: "Rabies",
  vaccinationDate: "2025-07-21",
  batchNumber: null,
  nextDueDate: "2026-07-22",
  administeredByUserID: 1,
  administeredByName: "paulandrew igloso",
  notes: null,
  createdAt: "2025-07-21T00:00:00",
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(petsService.getAll).mockResolvedValue([pet])
  vi.mocked(usersService.getAll).mockResolvedValue([])
  vi.mocked(medicalRecordsService.getAll).mockResolvedValue([])
  vi.mocked(vaccinationsService.getAll).mockResolvedValue([rabies])
  vi.mocked(appointmentsService.getAll).mockResolvedValue([])
  vi.mocked(documentsService.getAll).mockResolvedValue([])
})

afterEach(() => cleanup())

describe("pet profile deep link", () => {
  it("opens the URL-specified pet on its Vaccinations tab", async () => {
    render(
      <MemoryRouter initialEntries={["/pets?petId=9&vaccineId=1"]}>
        <PetProfilesPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText("Rabies")).toBeTruthy()
    expect(screen.getAllByText("bing").length).toBeGreaterThan(1)
  })
})
