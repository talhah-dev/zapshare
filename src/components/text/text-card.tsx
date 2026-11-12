"use client"

import { useState } from "react"
import { TextMessageItem } from "@/types/share"
import { Paper } from "@/components/ui/paper"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/ui/icon"
import { Pin } from "lucide-react"
import { useTimeAgo } from "@/hooks/use-time-ago"
import { toast } from "sonner"

interface TextCardProps {
  item: TextMessageItem
  onDelete: (id: string) => void
  onTogglePin?: (id: string) => void
}

export function TextCard({ item, onDelete, onTogglePin }: TextCardProps) {
  const [copied, setCopied] = useState(false)
  const timeAgo = useTimeAgo(item.createdAt)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.content)
      setCopied(true)
      toast.success("Copied to clipboard!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy to clipboard")
    }
  }

  const handleDownloadTxt = () => {
    const blob = new Blob([item.content], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `shared-note-${item.id}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.info("Downloaded as .txt")
  }

  const isUrl = /^https?:\/\/[^\s]+$/.test(item.content.trim())

  return (
    <Paper
      stock={item.isPinned ? "sticky-yellow" : "index-card"}
      rules={item.isPinned ? "none" : "index"}
      fastener={item.isPinned ? "pin" : false}
      fastenerTone="tomato"
      tilt={item.isPinned ? -0.45 : 0.2}
      shadow={item.isPinned ? "sticky" : "card"}
      seed={item.id}
      className="group p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-2">
          {item.isPinned && (
            <Badge variant="default" size="sm" className="gap-1">
              <Pin className="size-2.5 rotate-45" />
              Pinned
            </Badge>
          )}
          <span className="flex items-center gap-1">
            <Icon name="clock" size={13} />
            {timeAgo}
          </span>
          <span>•</span>
          <span className="ll-num">{item.charCount} chars</span>
        </div>

        <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100">
          {onTogglePin && (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => onTogglePin(item.id)}
              className={`size-7 cursor-pointer ${
                item.isPinned ? "text-marker" : "text-muted-foreground hover:text-foreground"
              }`}
              title={item.isPinned ? "Unpin note" : "Pin note"}
            >
              <Pin className="size-3.5" />
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleDownloadTxt}
            className="size-7 text-muted-foreground hover:text-foreground cursor-pointer"
            title="Download as text file"
          >
            <Icon name="download" size={14} />
          </Button>

          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => onDelete(item.id)}
            className="size-7 text-muted-foreground hover:text-destructive cursor-pointer"
            title="Delete note"
          >
            <Icon name="trash" size={14} />
          </Button>
        </div>
      </div>

      <div className="relative rounded-sm border border-line-soft/70 bg-paper/75 p-3 font-mono text-xs leading-relaxed text-foreground break-words whitespace-pre-wrap selection:bg-hi/60">
        {item.content}
      </div>

      <div className="flex items-center justify-between pt-0.5">
        {isUrl ? (
          <a
            href={item.content.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-link hover:text-link-hover underline underline-offset-4"
          >
            <Icon name="external-link" size={13} />
            Open Link
          </a>
        ) : (
          <span className="text-xs text-muted-foreground ll-num">
            {item.wordCount} {item.wordCount === 1 ? "word" : "words"}
          </span>
        )}

        <Button
          size="sm"
          variant={copied ? "default" : "secondary"}
          onClick={handleCopy}
          className="h-8 px-3 gap-1.5 cursor-pointer"
        >
          {copied ? (
            <>
              <Icon name="check" size={14} />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Icon name="copy" size={14} />
              <span>Copy Text</span>
            </>
          )}
        </Button>
      </div>
    </Paper>
  )
}
