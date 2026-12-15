export const allowedDocumentExtensions = [".pdf", ".doc", ".docx", ".jpg", ".png"]

export const unsupportedFileMessage =
  "Unsupported file type. Please upload a PDF, DOC, DOCX, JPG, or PNG file."

export function isSupportedDocumentFile(fileName: string) {
  const extension = fileName.slice(fileName.lastIndexOf(".")).toLowerCase()
  return allowedDocumentExtensions.includes(extension)
}
