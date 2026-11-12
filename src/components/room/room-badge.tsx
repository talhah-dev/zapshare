"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useRoom } from "@/components/providers/room-provider"
import { RoomDialog } from "@/components/room/room-dialog"
import { Icon } from "@/components/ui/icon"

export function RoomBadge() {
  const { roomCode, isPrivate } = useRoom()
  const [dialogOpen, setDialogOpen] = useState(false)

  return (
    <>
      <Button
        variant={isPrivate ? "secondary" : "outline"}
        size="sm"
        onClick={() => setDialogOpen(true)}
        className="gap-1.5 cursor-pointer"
        title={isPrivate ? `Private Room: ${roomCode.toUpperCase()}` : "Public Space"}
      >
        {isPrivate ? (
          <>
            <Icon name="lock" size={14} className="text-ink-you" />
            <span className="font-mono text-xs font-medium uppercase text-ink-you">
              #{roomCode}
            </span>
          </>
        ) : (
          <>
            <Icon name="globe" size={14} className="text-green" />
            <span className="hidden sm:inline">Public Space</span>
            <span className="sm:hidden">Public</span>
          </>
        )}
      </Button>

      <RoomDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
