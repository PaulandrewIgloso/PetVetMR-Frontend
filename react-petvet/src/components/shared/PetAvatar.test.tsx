import { describe, expect, it, vi } from "vitest"
import { render, waitFor } from "@testing-library/react"
import { PetAvatar } from "./PetAvatar"
import { petsService } from "@/services/pets/pets.service"

function renderedClassName(container: HTMLElement) {
  return container.firstElementChild?.className ?? ""
}

describe("Pet Avatar", () => {
  it("shows a Placeholder Avatar in the pet's color at the requested size when the pet has no photo", () => {
    const { container } = render(
      <PetAvatar
        petID={7}
        petName="Luna"
        hasPhoto={false}
        colorClassName="bg-orange-200"
        className="h-7 w-7 shrink-0 rounded-full"
      />,
    )

    expect(container.querySelector("img")).toBeNull()
    expect(renderedClassName(container)).toContain("h-7")
    expect(renderedClassName(container)).toContain("w-7")
    expect(renderedClassName(container)).toContain("rounded-full")
    expect(renderedClassName(container)).toContain("bg-orange-200")
    expect(container.firstElementChild?.textContent).toBe("L")
  })

  it("shows the initials of a multi-word pet name in the Placeholder Avatar", () => {
    const { container } = render(
      <PetAvatar
        petID={8}
        petName="browny bear"
        hasPhoto={false}
        colorClassName="bg-sky-200"
        className="h-9 w-9 shrink-0 rounded-full"
      />,
    )

    expect(container.firstElementChild?.textContent).toBe("BB")
  })

  it("shows a Placeholder Avatar when the pet's photo cannot be loaded", async () => {
    vi.spyOn(petsService, "getPhotoBlob")
      .mockResolvedValueOnce(new Blob(["photo"]))
      .mockRejectedValueOnce(new Error("load failed"))
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: () => "blob:pet-photo",
      revokeObjectURL: () => {},
    })

    const { container, rerender } = render(
      <PetAvatar
        petID={7}
        hasPhoto
        colorClassName="bg-sky-200"
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />,
    )
    await waitFor(() =>
      expect(container.querySelector("img")?.getAttribute("src")).toBe("blob:pet-photo"),
    )

    rerender(
      <PetAvatar
        petID={8}
        hasPhoto
        colorClassName="bg-sky-200"
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />,
    )

    await waitFor(() => expect(container.querySelector("img")).toBeNull())
    expect(renderedClassName(container)).toContain("bg-sky-200")
    expect(renderedClassName(container)).toContain("h-9")
  })

  it("shows the pet's photo at the requested size when it loads", async () => {
    vi.spyOn(petsService, "getPhotoBlob").mockResolvedValue(new Blob(["photo"]))
    vi.stubGlobal("URL", {
      ...URL,
      createObjectURL: () => "blob:pet-photo",
      revokeObjectURL: () => {},
    })

    const { container } = render(
      <PetAvatar
        petID={7}
        hasPhoto
        colorClassName="bg-orange-200"
        className="h-7 w-7 shrink-0 rounded-full object-cover"
      />,
    )

    await waitFor(() =>
      expect(container.querySelector("img")?.getAttribute("src")).toBe("blob:pet-photo"),
    )
    expect(container.querySelector("img")?.className).toContain("object-cover")
  })

  it("shows a Placeholder Avatar at the default size when no size is requested", () => {
    const { container } = render(
      <PetAvatar petID={8} hasPhoto={false} colorClassName="bg-emerald-200" />,
    )

    expect(renderedClassName(container)).toContain("h-10")
    expect(renderedClassName(container)).toContain("w-10")
    expect(renderedClassName(container)).toContain("bg-emerald-200")
  })
})
