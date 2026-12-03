"use client"

import { useState, useEffect, useCallback } from "react"
import { Paper } from "@/components/ui/paper"
import { Progress } from "@/components/ui/progress"
import {
  Dropzone,
  DropzoneArea,
  DropzoneIcon,
  DropzoneTitle,
} from "@/components/ui/dropzone"
import { Icon } from "@/components/ui/icon"
import { Mascot } from "@/components/ui/mascot"
import { Badge } from "@/components/ui/badge"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { toast } from "sonner"
import { SharedFileItem } from "@/types/share"
import { uploadFileToStorage } from "@/lib/file-service"
import { useRoom } from "@/components/providers/room-provider"

interface FileDropzoneProps {
  onFilesUploaded: (newFiles: SharedFileItem[]) => void
}

export function FileDropzone({ onFilesUploaded }: FileDropzoneProps) {
  const { roomCode } = useRoom()
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadingCount, setUploadingCount] = useState(0)

  const processFiles = useCallback(
    async (filesArray: File[]) => {
      if (!filesArray || filesArray.length === 0) return
      if (isUploading) return

      setUploadingCount(filesArray.length)
      setIsUploading(true)
      setUploadProgress(20)

      try {
        const uploadedResults: SharedFileItem[] = []

        for (let i = 0; i < filesArray.length; i++) {
          const file = filesArray[i]
          const uploaded = await uploadFileToStorage(file, roomCode, (filePercent) => {
            const overall = Math.round(((i + filePercent / 100) / filesArray.length) * 100)
            setUploadProgress(Math.max(1, overall))
          })
          uploadedResults.push(uploaded)
          const progressPercentage = Math.round(((i + 1) / filesArray.length) * 100)
          setUploadProgress(progressPercentage)
        }

        onFilesUploaded(uploadedResults)
        toast.success(
          uploadedResults.length === 1
            ? `Uploaded "${uploadedResults[0].name}"`
            : `Uploaded ${uploadedResults.length} files successfully`
        )
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "File upload failed. Please try again."
        toast.error(msg)
      } finally {
        setIsUploading(false)
        setUploadProgress(0)
        setUploadingCount(0)
      }
    },
    [roomCode, onFilesUploaded, isUploading]
  )

  // Listen for global and container paste events (Ctrl+V / Cmd+V image and file pasting)
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      // Don't intercept paste if user is typing in a textarea or text input
      const target = e.target as HTMLElement | null
      const tagName = target?.tagName?.toLowerCase()
      if (
        tagName === "textarea" ||
        (tagName === "input" && (target as HTMLInputElement).type === "text")
      ) {
        return
      }

      const clipboardData = e.clipboardData
      if (!clipboardData) return

      const extractedFiles: File[] = []

      // 1. Check clipboard items for image/file blobs
      if (clipboardData.items && clipboardData.items.length > 0) {
        for (let i = 0; i < clipboardData.items.length; i++) {
          const item = clipboardData.items[i]
          if (item.kind === "file") {
            const file = item.getAsFile()
            if (file) {
              // Ensure pasted screenshots have a meaningful file name
              if (!file.name || file.name === "image.png") {
                const ext = file.type ? file.type.split("/")[1] || "png" : "png"
                const renamed = new File(
                  [file],
                  `pasted-image-${Date.now()}.${ext}`,
                  { type: file.type || "image/png" }
                )
                extractedFiles.push(renamed)
              } else {
                extractedFiles.push(file)
              }
            }
          }
        }
      }

      // 2. Check clipboard files fallback
      if (extractedFiles.length === 0 && clipboardData.files && clipboardData.files.length > 0) {
        for (let i = 0; i < clipboardData.files.length; i++) {
          extractedFiles.push(clipboardData.files[i])
        }
      }

      if (extractedFiles.length > 0) {
        e.preventDefault()
        toast.info(
          `Detected ${extractedFiles.length} pasted ${
            extractedFiles.length === 1 ? "file" : "files"
          }, uploading...`
        )
        void processFiles(extractedFiles)
      }
    }

    window.addEventListener("paste", handlePaste)
    return () => {
      window.removeEventListener("paste", handlePaste)
    }
  }, [processFiles])

  return (
    <Paper stock="paper" tape="corner" tilt={false} shadow="paper" className="p-4 sm:p-6">
      <Dropzone
        multiple
        disabled={isUploading}
        files={[]}
        onDrop={(accepted) => {
          void processFiles(accepted)
        }}
      >
        <DropzoneArea className="min-h-48 sm:min-h-52">
          {isUploading ? (
            <div className="w-full max-w-sm space-y-3 py-2 flex flex-col items-center">
              <Mascot pose="carry" size={60} />
              <div className="w-full flex items-center justify-between text-xs font-bold">
                <span className="text-foreground">
                  Uploading {uploadingCount} {uploadingCount === 1 ? "file" : "files"} to ZapShare...
                </span>
                <span className="text-muted-foreground font-mono">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2.5 w-full" />
              <p className="text-xs text-muted-foreground">
                Instant upload, available anywhere
              </p>
            </div>
          ) : (
            <>
              <DropzoneIcon />
              <DropzoneTitle>
                Drag &amp; drop files here, or{" "}
                <span className="text-ink-you underline decoration-wavy decoration-1 underline-offset-4">
                  browse
                </span>
              </DropzoneTitle>

              {/* Paste shortcut hint badge */}
              <div className="mt-1 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <span>or copy any image and press</span>
                <KbdGroup>
                  <Kbd>Ctrl</Kbd>
                  <span>+</span>
                  <Kbd>V</Kbd>
                </KbdGroup>
                <span>to paste &amp; upload</span>
              </div>

              <p className="text-xs text-muted-foreground max-w-sm mt-2 text-center">
                Upload photos, documents, videos, archives, or code files. Anyone can download them instantly from anywhere.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Badge variant="outline" size="sm" className="gap-1.5">
                  <Icon name="image" size={12} />
                  Images (PNG, JPG, WebP)
                </Badge>
                <Badge variant="outline" size="sm" className="gap-1.5">
                  <Icon name="file-text" size={12} />
                  Documents (PDF, DOCX)
                </Badge>
                <Badge variant="outline" size="sm" className="gap-1.5">
                  <Icon name="archive" size={12} />
                  Any File Type
                </Badge>
              </div>
            </>
          )}
        </DropzoneArea>
      </Dropzone>
    </Paper>
  )
}
