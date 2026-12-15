import { useEffect, useState } from "react"
import { petsService } from "@/services/pets/pets.service"

interface PetAvatarProps {
  petID: number
  petName?: string | null
  hasPhoto: boolean
  colorClassName: string
  className?: string
}

function initialsFor(petName?: string | null) {
  if (!petName) return ""
  return petName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}

export function PetAvatar({ petID, petName, hasPhoto, colorClassName, className }: PetAvatarProps) {
  const [objectUrl, setObjectUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!hasPhoto) {
      setObjectUrl(null)
      return
    }
    let cancelled = false
    let currentUrl: string | null = null

    petsService
      .getPhotoBlob(petID)
      .then((blob) => {
        if (cancelled) return
        currentUrl = URL.createObjectURL(blob)
        setObjectUrl(currentUrl)
      })
      .catch(() => {
        if (!cancelled) setObjectUrl(null)
      })

    return () => {
      cancelled = true
      if (currentUrl) URL.revokeObjectURL(currentUrl)
    }
  }, [petID, hasPhoto])

  if (objectUrl) {
    return (
      <img
        src={objectUrl}
        alt=""
        className={className ?? "h-10 w-10 shrink-0 rounded-full object-cover"}
      />
    )
  }

  return (
    <div
      aria-hidden="true"
      className={`${className ?? "h-10 w-10 shrink-0 rounded-full"} ${colorClassName} flex items-center justify-center select-none text-sm font-semibold leading-none text-slate-700`}
    >
      {initialsFor(petName)}
    </div>
  )
}