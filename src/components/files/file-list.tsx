"use client"

import { useMemo, useState } from "react"
import { SharedFileItem } from "@/types/share"
import { FileCard } from "@/components/files/file-card"
import { FileListSkeleton } from "@/components/skeletons/file-list-skeleton"
import { DeleteFileDialog } from "@/components/files/delete-file-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Paper } from "@/components/ui/paper"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { Icon } from "@/components/ui/icon"
import { StorageIndicator } from "@/components/common/storage-indicator"

interface FileListProps {
  files: SharedFileItem[]
  isLoading?: boolean
  onDelete: (id: string, storagePath?: string) => void
  onClearAll: () => void
}

export function FileList({
  files,
  isLoading = false,
  onDelete,
  onClearAll,
}: FileListProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [fileToDelete, setFileToDelete] = useState<SharedFileItem | null>(null)
  const [isClearAllOpen, setIsClearAllOpen] = useState(false)

  const totalBytes = useMemo(
    () => files.reduce((acc, f) => acc + (f.size || 0), 0),
    [files]
  )

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return files
    return files.filter((file) => file.name.toLowerCase().includes(q))
  }, [files, searchQuery])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-script text-xl font-bold tracking-tight text-foreground">
            Shared Files
          </h2>
          {isLoading ? (
            <Skeleton className="h-5 w-7 rounded-full" />
          ) : (
            <Badge variant="secondary" size="sm" count={files.length} />
          )}
          <StorageIndicator
            type="files"
            usedBytes={totalBytes}
            itemsCount={files.length}
          />
        </div>

        {!isLoading && files.length > 0 && (
          <div className="flex items-center gap-2">
            {files.length > 2 && (
              <div className="relative w-40 sm:w-48">
                <Icon
                  name="search"
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground z-10"
                />
                <Input
                  type="text"
                  placeholder="Filter files..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pl-8 text-xs"
                />
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsClearAllOpen(true)}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <Icon name="trash" size={14} />
              <span>Clear All</span>
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <FileListSkeleton />
      ) : files.length === 0 ? (
        <Paper stock="slip" tilt={false} shadow="slip" className="p-2">
          <Empty className="border py-8 md:py-10">
            <EmptyHeader>
              <EmptyMedia pose="sketch" size={84} />
              <EmptyTitle>No files uploaded yet</EmptyTitle>
              <EmptyDescription>
                Drop images, PDFs, archives, or any files into the dropzone above to share them instantly with anyone.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Paper>
      ) : filteredFiles.length === 0 ? (
        <Paper stock="slip" tilt={false} shadow="slip" className="p-6 text-center text-sm text-muted-foreground">
          No files match &ldquo;{searchQuery}&rdquo;.
        </Paper>
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filteredFiles.map((file) => (
            <FileCard
              key={file.id}
              file={file}
              onDelete={() => setFileToDelete(file)}
            />
          ))}
        </div>
      )}

      <DeleteFileDialog
        open={!!fileToDelete}
        onOpenChange={(open) => {
          if (!open) setFileToDelete(null)
        }}
        title="Delete file?"
        description={`Are you sure you want to delete "${fileToDelete?.name}"? This will permanently remove the file from storage.`}
        confirmText="Delete File"
        onConfirm={() => {
          if (fileToDelete) {
            onDelete(fileToDelete.id, fileToDelete.storagePath)
            setFileToDelete(null)
          }
        }}
      />

      <DeleteFileDialog
        open={isClearAllOpen}
        onOpenChange={setIsClearAllOpen}
        title="Clear all shared files?"
        description={`Are you sure you want to delete all ${files.length} shared ${
          files.length === 1 ? "file" : "files"
        }? This action cannot be undone.`}
        confirmText="Delete All Files"
        onConfirm={() => {
          onClearAll()
          setIsClearAllOpen(false)
        }}
      />
    </div>
  )
}
