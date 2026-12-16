import { useState } from "react"
import { X, Download } from "lucide-react"
import type { PetReadDto } from "@/services/pets/pets.dtos"
import type { MedicalRecordReadDto } from "@/services/medicalRecords/medicalRecords.dtos"
import type { VaccinationReadDto } from "@/services/vaccinations/vaccinations.dtos"
import type { AppointmentReadDto } from "@/services/appointments/appointments.dtos"
import type { DocumentsReadDto } from "@/services/documents/documents.dtos"
import { PetAvatar } from "./PetAvatar"
import { documentsService } from "@/services/documents/documents.service"

// Helpers
function formatAge(dateOfBirth: string | null): string {
  if (!dateOfBirth) return "—"
  const dob = new Date(dateOfBirth)
  const now = new Date()
  let years = now.getFullYear() - dob.getFullYear()
  const monthDiff = now.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) years--
  if (years < 1) {
    const months = (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth())
    return `${Math.max(months, 0)} mo`
  }
  return years === 1 ? "1 yr" : `${years} yrs`
}

function formatGender(gender: string | null): string {
  if (gender === "M") return "Male"
  if (gender === "F") return "Female"
  if (gender === "N") return "Neutered"
  return "Unknown"
}

interface PetDetailsDrawerProps {
  isOpen: boolean
  onClose: () => void
  pet: PetReadDto | null
  initialTab?: TabType
  records: MedicalRecordReadDto[]
  vaccinations: VaccinationReadDto[]
  appointments: AppointmentReadDto[]
  documents: DocumentsReadDto[]
}

type TabType = "Medical Records" | "Vaccinations" | "Appointments" | "Documents"

export function PetDetailsDrawer({
  isOpen,
  onClose,
  pet,
  initialTab = "Medical Records",
  records,
  vaccinations,
  appointments,
  documents
}: PetDetailsDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab)
  const [downloadingId, setDownloadingId] = useState<number | null>(null)

  // Reset tab when drawer opens for a (new) pet
  const openKey = isOpen ? `${pet?.petID}:${initialTab}` : ""
  const [prevOpenKey, setPrevOpenKey] = useState(openKey)
  if (openKey !== prevOpenKey) {
    setPrevOpenKey(openKey)
    if (isOpen) setActiveTab(initialTab)
  }

  if (!isOpen || !pet) return null

  // Filter data for this specific pet
  const petRecords = records.filter(r => r.petID === pet.petID)
  const petVaccinations = vaccinations.filter(v => v.petID === pet.petID)
  const petAppointments = appointments.filter(a => a.petID === pet.petID)
  const petDocuments = documents.filter(d => d.petID === pet.petID)

  const handleDownload = async (doc: DocumentsReadDto) => {
    setDownloadingId(doc.documentID)
    try {
      await documentsService.download(doc.documentID, doc.fileName)
    } catch {
      alert("Could not download this file.")
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50" onClick={onClose}>
      {/* Drawer Panel */}
      <div 
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform sm:max-w-lg"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold !text-black">Pet Details</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pet Info */}
        <div className="flex items-center gap-4 border-b bg-slate-50 px-6 py-5">
          <PetAvatar
            petID={pet.petID}
            petName={pet.name}
            hasPhoto={!!pet.photoPath}
            colorClassName="bg-teal-200"
            className="h-16 w-16 shrink-0 rounded-full object-cover shadow-sm"
          />
          <div className="min-w-0">
            <h3 className="truncate text-xl font-bold text-slate-900">{pet.name}</h3>
            <p className="text-sm text-slate-600">
              {pet.species} • {pet.breed || "Unknown breed"} • {formatAge(pet.dateOfBirth)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {formatGender(pet.gender)} • Owner: {pet.ownerName || "—"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 overflow-x-auto border-b px-4 scrollbar-hide">
          {(["Medical Records", "Vaccinations", "Appointments", "Documents"] as TabType[]).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? "border-teal-600 text-teal-700"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* Medical Records */}
          {activeTab === "Medical Records" && (
            <div className="space-y-4">
              {petRecords.length === 0 && <p className="text-sm text-slate-500">No medical records.</p>}
              {petRecords.map(r => (
                <div key={r.recordID} className="rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-slate-900">{r.diagnosis || "General Visit"}</span>
                    <span className="text-xs text-slate-500">{r.visitDate.slice(0, 10)}</span>
                  </div>
                  {r.treatment && <p className="text-sm text-slate-700 mb-1"><strong className="text-slate-900">Treatment:</strong> {r.treatment}</p>}
                  {r.prescriptions && <p className="text-sm text-slate-700"><strong className="text-slate-900">Rx:</strong> {r.prescriptions}</p>}
                </div>
              ))}
            </div>
          )}

          {/* Vaccinations */}
          {activeTab === "Vaccinations" && (
            <div className="space-y-4">
              {petVaccinations.length === 0 && <p className="text-sm text-slate-500">No vaccinations.</p>}
              {petVaccinations.map(v => (
                <div key={v.vaccinationID} className="flex justify-between rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{v.vaccineType}</p>
                    <p className="text-xs text-slate-500">Given: {v.vaccinationDate}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-700 font-medium">Due: {v.nextDueDate || "—"}</p>
                    {v.batchNumber && <p className="text-xs text-slate-400">Batch: {v.batchNumber}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Appointments */}
          {activeTab === "Appointments" && (
            <div className="space-y-4">
              {petAppointments.length === 0 && <p className="text-sm text-slate-500">No appointments.</p>}
              {petAppointments.map(a => (
                <div key={a.appointmentID} className="rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-slate-900">{a.reason || "General Visit"}</p>
                      <p className="text-xs text-slate-500">{new Date(a.appointmentDateTime).toLocaleString()}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                      {a.status === "NoShow" ? "No Show" : a.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Documents */}
          {activeTab === "Documents" && (
            <div className="space-y-4">
              {petDocuments.length === 0 && <p className="text-sm text-slate-500">No documents.</p>}
              {petDocuments.map(d => (
                <div key={d.documentID} className="flex items-center justify-between rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="min-w-0 pr-4">
                    <p className="font-semibold text-slate-900 truncate">{d.description || d.fileName}</p>
                    <p className="text-xs text-slate-500">{d.documentType} • {d.uploadedAt.slice(0, 10)}</p>
                  </div>
                  <button 
                    onClick={() => handleDownload(d)}
                    disabled={downloadingId === d.documentID}
                    className="flex shrink-0 items-center gap-1 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 disabled:opacity-50"
                  >
                    <Download className="h-3 w-3" />
                    {downloadingId === d.documentID ? "..." : "Download"}
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}