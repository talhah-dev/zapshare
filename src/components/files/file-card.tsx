"use client"

import { useState } from "react"
import Image from "next/image"
import { SharedFileItem } from "@/types/share"
import { Paper } from "@/components/ui/paper"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/ui/icon"
import { useTimeAgo } from "@/hooks/use-time-ago"
import { toast } from "sonner"

interface FileCardProps {
  file: SharedFileItem
  onDelete: (id: string, storagePath?: string) => void
}

export function FileCard({ file, onDelete }: FileCardProps) {
  const [copied, setCopied] = useState(false)
  const timeAgo = useTimeAgo(file.createdAt)

  const getCategoryIcon = () => {
    switch (file.category) {
      case "image":
        return <Icon name="image" size={22} className="text-ink-you" />
      case "document":
        return <Icon name="file-text" size={22} className="text-marker" />
      case "archive":
        return <Icon name="archive" size={22} className="text-ink-you" />
      case "video":
        return <Icon name="film" size={22} className="text-red" />
      case "audio":
        return <Icon name="music" size={22} className="text-grape" />
      case "code":
        return <Icon name="file-code" size={22} className="text-green" />
      default:
        return <Icon name="file" size={22} className="text-ink-soft" />
    }
  }

  const handleDownload = () => {
    let url = file.publicUrl || file.previewUrl

    if (!url && file.blob) {
      url = URL.createObjectURL(file.blob)
    }

    if (!url) {
      const blob = new Blob([`ZapShare content for file: ${file.name}`], {
        type: file.type || "application/octet-stream",
      })
      url = URL.createObjectURL(blob)
    }

    const a = document.createElement("a")
    a.href = url
    a.download = file.name
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)

    toast.success(`Downloading "${file.name}"`)
  }

  const handleCopyFileName = async () => {
    try {
      await navigator.clipboard.writeText(file.name)
      setCopied(true)
      toast.info(`Copied "${file.name}" to clipboard`)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy file name")
    }
  }

  const imageSrc = file.previewUrl || file.publicUrl

  return (
    <Paper
      stock="card"
      tilt={0.25}
      shadow="card"
      seed={file.id}
      className="group p-4"
    >
      <div className="flex items-start gap-3.5">
        <div
          className={`relative flex size-13 shrink-0 items-center justify-center overflow-hidden ${
            imageSrc
              ? "-rotate-2 border-2 border-photo bg-photo shadow-xs"
              : "rounded-sm border border-line-soft bg-slip"
          }`}
        >
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={file.name}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            getCategoryIcon()
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h4
              className="truncate text-sm font-bold text-foreground"
              title={file.name}
            >
              {file.name}
            </h4>
            <Badge variant="secondary" size="sm" className="shrink-0 font-mono">
              {file.formattedSize}
            </Badge>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="capitalize">{file.category}</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Icon name="clock" size={12} />
              {timeAgo}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-line-soft pt-2.5">
        <Button
          variant="ghost"
          size="xs"
          onClick={handleCopyFileName}
          className="h-7 px-2 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {copied ? (
            <>
              <Icon name="check" size={13} className="text-green" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Icon name="copy" size={13} />
              <span>Copy Name</span>
            </>
          )}
        </Button>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(file.id, file.storagePath)}
            className="size-7 text-muted-foreground hover:text-destructive cursor-pointer"
            title="Delete file"
          >
            <Icon name="trash" size={14} />
          </Button>

          <Button
            size="xs"
            onClick={handleDownload}
            className="h-7 px-2.5 gap-1 cursor-pointer"
          >
            <Icon name="download" size={13} />
            <span>Download</span>
          </Button>
        </div>
      </div>
    </Paper>
  )
}
