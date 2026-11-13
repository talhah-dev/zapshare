"use client"

import { useState } from "react"
import Image from "next/image"
import { SharedFileItem } from "@/types/share"
import { Paper } from "@/components/ui/paper"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/ui/icon"
import { useTimeAgo } from "@/hooks/use-time-ago"
import { getFileTypeConfig } from "@/lib/file-type-visual"
import { toast } from "sonner"

interface FileCardProps {
  file: SharedFileItem
  onDelete: (id: string, storagePath?: string) => void
}

export function FileCard({ file, onDelete }: FileCardProps) {
  const [copied, setCopied] = useState(false)
  const [imageError, setImageError] = useState(false)
  const timeAgo = useTimeAgo(file.createdAt)

  const isImageFile =
    file.category === "image" ||
    file.type?.startsWith("image/") ||
    /\.(jpg|jpeg|png|gif|webp|bmp|ico|svg|avif)$/i.test(file.name)

  const canShowImageThumbnail =
    isImageFile && !imageError && Boolean(file.previewUrl || file.publicUrl)

  const fileConfig = getFileTypeConfig(file.name, file.type)
  const TypeIcon = fileConfig.icon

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
          className={`relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-md transition-transform group-hover:scale-[1.02] ${
            canShowImageThumbnail
              ? "-rotate-2 border-2 border-photo bg-photo shadow-xs"
              : `border ${fileConfig.borderClass} ${fileConfig.bgClass}`
          }`}
        >
          {canShowImageThumbnail && imageSrc ? (
            <Image
              src={imageSrc}
              alt={file.name}
              fill
              unoptimized
              onError={() => setImageError(true)}
              className="object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-0.5 select-none">
              <TypeIcon size={24} className={fileConfig.colorClass} />
              <span
                className={`text-[9px] font-extrabold tracking-wider leading-none font-mono ${fileConfig.colorClass}`}
              >
                {fileConfig.badge}
              </span>
            </div>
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
