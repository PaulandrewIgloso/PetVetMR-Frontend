import { useEffect, useState } from "react"
import { AppShell } from "@/components/layout/Appshell"
import { Upload, Download, FileText, Pencil, Search, Trash2, X } from "lucide-react"
import { documentsService } from "@/services/documents/documents.service"
import type { DocumentsReadDto } from "@/services/documents/documents.dtos"
import { petsService } from "@/services/pets/pets.service"
import type { PetReadDto } from "@/services/pets/pets.dtos"
import { useAuth } from "@/services/auth/auth.service"
import { useUnsavedChangesGuard } from "@/components/shared/useUnsavedChangesGuard"
import { ViewToggle } from "@/components/shared/ViewToggle"
import { useViewMode } from "@/components/shared/useViewMode"
import {
  allowedDocumentExtensions,
  isSupportedDocumentFile,
  unsupportedFileMessage,
} from "./documentFileTypes"

const avatarColors = ["bg-orange-200", "bg-slate-300", "bg-amber-300", "bg-yellow-200", "bg-slate-200", "bg-emerald-200", "bg-sky-200"]

function colorForId(id: number) {
  return avatarColors[id % avatarColors.length]
}

const docTypeOptions = ["Lab Result", "Radiology", "Clinical Report"]

const typeStyles: Record<string, string> = {
  "Lab Result": "bg-sky-100 text-sky-600",
  "Radiology": "bg-orange-100 text-orange-600",
  "Clinical Report": "bg-emerald-100 text-emerald-600",
}

const emptyForm = {
  petID: "",
  documentType: docTypeOptions[0],
  description: "",
  file: null as File | null,
}

const emptyEditForm = {
  petID: "",
  documentType: docTypeOptions[0],
  description: "",
  file: null as File | null,
}

export default function DocumentsPage() {
  const { isAdmin } = useAuth()

  const [documents, setDocuments] = useState<DocumentsReadDto[]>([])
  const [pets, setPets] = useState<PetReadDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const [search, setSearch] = useState("")
  const { viewMode, setViewMode } = useViewMode("documents", "card")

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState("")
  const [fileError, setFileError] = useState("")
  const [downloadingId, setDownloadingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [docToDelete, setDocToDelete] = useState<DocumentsReadDto | null>(null)
  const [deleteNotice, setDeleteNotice] = useState<{ kind: "success" | "error"; message: string } | null>(null)

  const [editingDoc, setEditingDoc] = useState<DocumentsReadDto | null>(null)
  const [editForm, setEditForm] = useState(emptyEditForm)
  const [isEditing, setIsEditing] = useState(false)
  const [editError, setEditError] = useState("")
  const [editFileError, setEditFileError] = useState("")

  useEffect(() => {
    let cancelled = false
    async function load() {
      setIsLoading(true)
      setLoadError("")
      try {
        const requests: [Promise<DocumentsReadDto[]>, Promise<PetReadDto[]> | Promise<PetReadDto[]>] = [
          documentsService.getAll(),
          isAdmin ? petsService.getAll() : Promise.resolve([]),
        ]
        const [documentsData, petsData] = await Promise.all(requests)
        if (!cancelled) {
          setDocuments(documentsData)
          setPets(petsData)
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            typeof err === "object" && err && "message" in err
              ? String((err as { message: unknown }).message)
              : "Failed to load documents."
          setLoadError(message)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [isAdmin])

  const closeModal = () => {
    setIsModalOpen(false)
    setForm(emptyForm)
    setSaveError("")
    setFileError("")
  }

  const { requestClose, dialog: unsavedChangesDialog } = useUnsavedChangesGuard(form, isModalOpen)
  const handleCloseRequest = () => requestClose(closeModal)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    if (file && !isSupportedDocumentFile(file.name)) {
      setFileError(unsupportedFileMessage)
      setForm({ ...form, file: null })
      e.target.value = ""
      return
    }
    setFileError("")
    setForm({ ...form, file })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.petID || !form.file) return
    if (!isSupportedDocumentFile(form.file.name)) {
      setFileError(unsupportedFileMessage)
      setSaveError(unsupportedFileMessage)
      return
    }

    setIsSaving(true)
    setSaveError("")
    try {
      const formData = new FormData()
      formData.append("PetID", form.petID)
      formData.append("File", form.file)
      if (form.description.trim()) formData.append("Description", form.description.trim())
      formData.append("DocumentType", form.documentType)

      const created = await documentsService.upload(formData)
      setDocuments((prev) => [created, ...prev])
      closeModal()
    } catch (err) {
      const message =
        typeof err === "object" && err && "message" in err
          ? String((err as { message: unknown }).message)
          : "Could not upload document."
      setSaveError(message)
    } finally {
      setIsSaving(false)
    }
  }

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

  const openEditModal = (doc: DocumentsReadDto) => {
    setEditForm({
      petID: String(doc.petID),
      documentType: docTypeOptions.includes(doc.documentType ?? "")
        ? (doc.documentType as string)
        : docTypeOptions[0],
      description: doc.description ?? "",
      file: null,
    })
    setEditError("")
    setEditFileError("")
    setEditingDoc(doc)
  }

  const closeEditModal = () => {
    setEditingDoc(null)
    setEditForm(emptyEditForm)
    setEditError("")
    setEditFileError("")
  }

  const { requestClose: requestEditClose, dialog: unsavedEditChangesDialog } =
    useUnsavedChangesGuard(editForm, editingDoc !== null)
  const handleEditCloseRequest = () => requestEditClose(closeEditModal)

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    if (file && !isSupportedDocumentFile(file.name)) {
      setEditFileError(unsupportedFileMessage)
      setEditForm({ ...editForm, file: null })
      e.target.value = ""
      return
    }
    setEditFileError("")
    setEditForm({ ...editForm, file })
  }

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingDoc || !editForm.petID) return
    if (editForm.file && !isSupportedDocumentFile(editForm.file.name)) {
      setEditFileError(unsupportedFileMessage)
      setEditError(unsupportedFileMessage)
      return
    }

    setIsEditing(true)
    setEditError("")
    try {
      const formData = new FormData()
      formData.append("PetID", editForm.petID)
      formData.append("DocumentType", editForm.documentType)
      formData.append("Description", editForm.description.trim())
      if (editForm.file) formData.append("File", editForm.file)

      const updated = await documentsService.update(editingDoc.documentID, formData)
      setDocuments((prev) => prev.map((d) => (d.documentID === updated.documentID ? updated : d)))
      closeEditModal()
    } catch (err) {
      const message =
        typeof err === "object" && err && "message" in err
          ? String((err as { message: unknown }).message)
          : "Could not update document."
      setEditError(message)
    } finally {
      setIsEditing(false)
    }
  }

  const confirmDelete = async () => {
    if (!docToDelete) return

    setDeletingId(docToDelete.documentID)
    try {
      await documentsService.remove(docToDelete.documentID)
      setDocuments((prev) => prev.filter((d) => d.documentID !== docToDelete.documentID))
      setDeleteNotice({ kind: "success", message: "Document deleted successfully." })
      setDocToDelete(null)
    } catch {
      setDeleteNotice({ kind: "error", message: "Could not delete this document. Please try again." })
      setDocToDelete(null)
    } finally {
      setDeletingId(null)
    }
  }

  const searchTerm = search.trim().toLowerCase()
  const filteredDocuments = searchTerm
    ? documents.filter((doc) =>
        [doc.description, doc.documentType, doc.petName, doc.fileName]
          .filter(Boolean)
          .some((field) => field!.toLowerCase().includes(searchTerm)),
      )
    : documents

  const renderDocumentActions = (doc: DocumentsReadDto) => (
    <>
      <button
        onClick={() => handleDownload(doc)}
        disabled={downloadingId === doc.documentID}
        className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 text-sm font-medium text-teal-700 hover:bg-slate-50 disabled:opacity-60"
      >
        <Download className="h-3.5 w-3.5" />
        {downloadingId === doc.documentID ? "Downloading..." : "Download"}
      </button>
      {isAdmin && (
        <>
          <button
            onClick={() => openEditModal(doc)}
            disabled={deletingId === doc.documentID}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            onClick={() => setDocToDelete(doc)}
            disabled={deletingId === doc.documentID}
            className="flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deletingId === doc.documentID ? "Deleting..." : "Delete"}
          </button>
        </>
      )}
    </>
  )

  return (
    <AppShell>
      <div className="space-y-4 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by description, type, or pet name..."
              aria-label="Search documents by description, type, or pet name"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-9 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <ViewToggle value={viewMode} onChange={setViewMode} />
            {isAdmin && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 via-teal-600 to-green-500 px-4 text-sm font-semibold text-white shadow-sm hover:opacity-90"
              >
                <Upload className="h-4 w-4" />
                Upload Document
              </button>
            )}
          </div>
        </div>

        {isLoading && <p className="text-sm text-slate-500">Loading documents...</p>}

        {loadError && !isLoading && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        {deleteNotice && (
          <div
            className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
              deleteNotice.kind === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <span>{deleteNotice.message}</span>
            <button
              onClick={() => setDeleteNotice(null)}
              aria-label="Dismiss notification"
              className="shrink-0 hover:opacity-70"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {!isLoading && !loadError && (viewMode === "card" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDocuments.map((doc) => (
              <div key={doc.documentID} className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-start gap-3">
                  <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${typeStyles[doc.documentType ?? ""] ?? "bg-slate-100 text-slate-600"}`}>
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">{doc.description || doc.fileName}</div>
                    <div className="text-xs text-teal-600">{doc.documentType ?? "Document"}</div>
                  </div>
                </div>

                <div className="mb-4 flex items-center gap-2 text-xs text-slate-500">
                  <div className={`h-5 w-5 shrink-0 rounded-full ${colorForId(doc.petID)}`} />
                  <span>{doc.petName ?? "—"} · {doc.uploadedAt.slice(0, 10)}</span>
                </div>

                <div className="flex gap-2">{renderDocumentActions(doc)}</div>
              </div>
            ))}

          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-white">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3 font-medium">Document</th>
                  <th className="px-6 py-3 font-medium">Pet</th>
                  <th className="px-6 py-3 font-medium">Type</th>
                  <th className="px-6 py-3 font-medium">Uploaded</th>
                  <th className="px-6 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.documentID} className="hover:bg-slate-50">
                    <td className="px-6 py-3">
                      <div className="max-w-[280px] truncate font-medium text-slate-900" title={doc.description || doc.fileName}>
                        {doc.description || doc.fileName}
                      </div>
                      <div className="max-w-[280px] truncate text-xs text-slate-500">{doc.fileName}</div>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className={`h-5 w-5 shrink-0 rounded-full ${colorForId(doc.petID)}`} />
                        <span className="text-slate-700">{doc.petName ?? "—"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-slate-600">{doc.documentType ?? "Document"}</td>
                    <td className="px-6 py-3 text-slate-600">{doc.uploadedAt.slice(0, 10)}</td>
                    <td className="px-6 py-3">
                      <div className="flex min-w-[220px] gap-2">{renderDocumentActions(doc)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}

        {!isLoading && !loadError && documents.length === 0 && (
          <p className="text-sm text-slate-500">No documents uploaded yet.</p>
        )}
        {!isLoading && !loadError && documents.length > 0 && filteredDocuments.length === 0 && (
          <p className="text-sm text-slate-500">No documents match "{search}".</p>
        )}
      </div>

      {/* Upload Document */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={handleCloseRequest}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl scrollbar-hide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between bg-gradient-to-r from-slate-900 to-teal-800 px-6 py-4">
              <h2 className="font-semibold text-white">Upload Document</h2>
              <button onClick={handleCloseRequest} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-6">
              {saveError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {saveError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Pet
                </label>
                <select
                  required
                  value={form.petID}
                  onChange={(e) => setForm({ ...form, petID: e.target.value })}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
                >
                  <option value="">— Select pet —</option>
                  {pets.map((p) => (
                    <option key={p.petID} value={p.petID}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Document Type
                </label>
                <select
                  value={form.documentType}
                  onChange={(e) => setForm({ ...form, documentType: e.target.value })}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
                >
                  {docTypeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                </label>
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Blood test results – June 2025"
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Select File
                </label>
                <input
                  type="file"
                  accept={allowedDocumentExtensions.join(",")}
                  required
                  onChange={handleFileChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-teal-700"
                />
                <p className="text-xs text-slate-500">Allowed: PDF, DOC, DOCX, JPG, PNG</p>
                {fileError && <p className="text-xs text-red-600">{fileError}</p>}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseRequest}
                  className="h-11 flex-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-11 flex-1 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-500 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
                >
                  {isSaving ? "Uploading..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {docToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900" style={{ color: "#000000" }}>Delete Document</h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete this document?
            </p>
            <p className="mt-1 truncate text-sm font-medium text-slate-900">
              {docToDelete.description || docToDelete.fileName}
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDocToDelete(null)}
                disabled={deletingId !== null}
                className="h-11 flex-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deletingId !== null}
                className="h-11 flex-1 rounded-lg bg-red-600 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deletingId !== null ? "Deleting..." : "Delete Document"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Document */}
      {editingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={handleEditCloseRequest}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-xl scrollbar-hide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between bg-gradient-to-r from-slate-900 to-teal-800 px-6 py-4">
              <h2 className="font-semibold text-white">Edit Document</h2>
              <button onClick={handleEditCloseRequest} className="text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="space-y-4 p-6">
              {editError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {editError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Pet
                </label>
                <select
                  required
                  value={editForm.petID}
                  onChange={(e) => setEditForm({ ...editForm, petID: e.target.value })}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
                >
                  <option value="">— Select pet —</option>
                  {pets.map((p) => (
                    <option key={p.petID} value={String(p.petID)}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Document Type
                </label>
                <select
                  value={editForm.documentType}
                  onChange={(e) => setEditForm({ ...editForm, documentType: e.target.value })}
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
                >
                  {docTypeOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Description
                </label>
                <input
                  type="text"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="e.g. Blood test results – June 2025"
                  className="h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:ring-2 focus:ring-teal-500/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Select File
                </label>
                <input
                  type="file"
                  accept={allowedDocumentExtensions.join(",")}
                  onChange={handleEditFileChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-teal-700"
                />
                <p className="text-xs text-slate-500">
                  Current file: {editingDoc.fileName} — leave empty to keep it. Allowed: PDF, DOC, DOCX, JPG, PNG
                </p>
                {editFileError && <p className="text-xs text-red-600">{editFileError}</p>}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleEditCloseRequest}
                  className="h-11 flex-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEditing}
                  className="h-11 flex-1 rounded-lg bg-gradient-to-r from-teal-700 to-emerald-500 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-60"
                >
                  {isEditing ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {unsavedChangesDialog}
      {unsavedEditChangesDialog}
    </AppShell>
  )
}