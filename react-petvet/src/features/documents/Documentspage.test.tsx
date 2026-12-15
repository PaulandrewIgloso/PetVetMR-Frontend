import { describe, expect, it } from "vitest"
import { isSupportedDocumentFile } from "./documentFileTypes"

describe("supported document file types", () => {
  it("allows the approved document and image formats", () => {
    expect(isSupportedDocumentFile("lab-result.pdf")).toBe(true)
    expect(isSupportedDocumentFile("report.doc")).toBe(true)
    expect(isSupportedDocumentFile("report.docx")).toBe(true)
    expect(isSupportedDocumentFile("radiology.jpg")).toBe(true)
    expect(isSupportedDocumentFile("radiology.png")).toBe(true)
    expect(isSupportedDocumentFile("LAB-RESULT.PDF")).toBe(true)
  })

  it("rejects media, archives, and other unsupported formats", () => {
    expect(isSupportedDocumentFile("song.mp3")).toBe(false)
    expect(isSupportedDocumentFile("video.mp4")).toBe(false)
    expect(isSupportedDocumentFile("backup.zip")).toBe(false)
    expect(isSupportedDocumentFile("backup.rar")).toBe(false)
    expect(isSupportedDocumentFile("payload.exe")).toBe(false)
    expect(isSupportedDocumentFile("notes.txt")).toBe(false)
    expect(isSupportedDocumentFile("disguised.pdf.exe")).toBe(false)
    expect(isSupportedDocumentFile("no-extension")).toBe(false)
  })
})
