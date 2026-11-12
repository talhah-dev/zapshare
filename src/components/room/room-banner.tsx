"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Paper } from "@/components/ui/paper"
import { Stamp } from "@/components/ui/stamp"
import { Icon } from "@/components/ui/icon"
import { useRoom } from "@/components/providers/room-provider"
import { toast } from "sonner"

export function RoomBanner() {
  const { roomCode, isPrivate, leaveRoom, getShareableLink } = useRoom()
  const [copied, setCopied] = useState(false)

  if (!isPrivate) {
    return null
  }

  const handleCopyLink = async () => {
    try {
      const link = getShareableLink()
      await navigator.clipboard.writeText(link)
      setCopied(true)
      toast.success("Private room link copied to clipboard")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Failed to copy link")
    }
  }

  return (
    <Paper
      stock="sticky-blue"
      tape="both"
      tilt={-0.3}
      shadow="sticky"
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-foreground"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-paper/70 text-ink-you">
          <Icon name="lock" size={15} />
        </div>
        <div className="min-w-0">
          <span className="font-bold">Private Room:</span>{" "}
          <span className="font-mono text-xs font-semibold uppercase tracking-wide text-ink-you">
            #{roomCode}
          </span>
          <span className="hidden sm:inline text-xs text-ink-soft ml-1.5">
            — Only people with this code or link can see these items.
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <Stamp
          text="PRIVATE"
          shape="rect"
          ink="ink-you"
          w={68}
          h={26}
          tilt={-4}
          className="hidden md:block shrink-0"
        />

        <Button
          variant="outline"
          size="xs"
          onClick={handleCopyLink}
          className="h-7 px-2.5 gap-1.5 cursor-pointer"
        >
          {copied ? (
            <Icon name="check" size={13} className="text-green" />
          ) : (
            <Icon name="share" size={13} />
          )}
          <span>Copy Invite Link</span>
        </Button>

        <Button
          variant="ghost"
          size="xs"
          onClick={leaveRoom}
          className="h-7 px-2 text-ink-soft hover:text-foreground cursor-pointer"
          title="Return to Public Space"
        >
          <Icon name="log-out" size={13} />
          <span>Exit</span>
        </Button>
      </div>
    </Paper>
  )
}
