import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import UserAccountsPage from "./UserAccountspage"
import { usersService } from "@/services/users/users.service"
import { rolesService } from "@/services/roles/roles.service"
import { petsService } from "@/services/pets/pets.service"
import type { UserReadDto } from "@/services/users/users.dtos"

vi.mock("@/components/layout/Appshell", async () => {
  const React = await import("react")
  return {
    AppShell: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  }
})

vi.mock("@/services/auth/auth.service", () => ({
  useAuth: () => ({
    register: vi.fn(),
    user: { id: 99, username: "admin", email: "admin@clinic.test", role: "Admin" },
    isAdmin: true,
  }),
}))

vi.mock("@/services/users/users.service", () => ({
  usersService: { getAll: vi.fn(), update: vi.fn() },
}))

vi.mock("@/services/roles/roles.service", () => ({
  rolesService: { getAll: vi.fn() },
}))

vi.mock("@/services/pets/pets.service", () => ({
  petsService: { getAll: vi.fn(), getPhotoBlob: vi.fn() },
}))

const paul: UserReadDto = {
  userID: 1,
  username: "paul",
  email: "paul@clinic.test",
  firstName: "Paul",
  lastName: "Dela Cruz",
  phone: "09171234567",
  roleID: 1,
  roleName: "Admin",
  isActive: true,
  createdAt: "2026-01-01T00:00:00",
}

const maria: UserReadDto = {
  ...paul,
  userID: 2,
  username: "maria",
  email: "maria.santos@example.com",
  firstName: "Maria Clara",
  lastName: "Santos",
  phone: "09987654321",
  roleID: 2,
  roleName: "PetOwner",
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(usersService.getAll).mockResolvedValue([paul, maria])
  vi.mocked(rolesService.getAll).mockResolvedValue([])
  vi.mocked(petsService.getAll).mockResolvedValue([])
})

afterEach(() => cleanup())

describe("User Accounts search", () => {
  it("filters users by full name, email, or phone as you type, and restores them when cleared", async () => {
    render(<UserAccountsPage />)
    expect((await screen.findAllByText("Paul Dela Cruz")).length).toBeGreaterThan(0)
    expect(screen.getAllByText("Maria Clara Santos").length).toBeGreaterThan(0)

    const searchInput = screen.getByPlaceholderText(/search by name, email, or phone/i)

    fireEvent.change(searchInput, { target: { value: "santos" } })
    expect(screen.queryAllByText("Paul Dela Cruz")).toHaveLength(0)
    expect(screen.getAllByText("Maria Clara Santos").length).toBeGreaterThan(0)

    fireEvent.change(searchInput, { target: { value: "0917" } })
    expect(screen.getAllByText("Paul Dela Cruz").length).toBeGreaterThan(0)
    expect(screen.queryAllByText("Maria Clara Santos")).toHaveLength(0)

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }))
    expect(screen.getAllByText("Paul Dela Cruz").length).toBeGreaterThan(0)
    expect(screen.getAllByText("Maria Clara Santos").length).toBeGreaterThan(0)
  })
})
