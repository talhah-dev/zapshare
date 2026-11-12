"use client"

import { SessionInfoDialog } from "@/components/layout/session-info-dialog"
import { ModeToggle } from "@/components/layout/mode-toggle"
import { RoomBadge } from "@/components/room/room-badge"
import { Paper } from "@/components/ui/paper"
import { Highlight } from "@/components/ui/highlight"
import { Icon } from "@/components/ui/icon"

export function Header() {
  return (
    <Paper
      as="header"
      stock="slip"
      tilt={false}
      shadow="slip"
      className="sticky top-0 z-(--ll-z-sticky) w-full border-b border-line-soft"
    >
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-sm bg-hi/70 text-ink shadow-xs -rotate-2">
            <Icon name="paperclip" size={20} className="text-ink-you" />
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-script text-[1.65rem] leading-none font-bold tracking-tight text-foreground">
              <Highlight tone="yellow">ZapShare</Highlight>
            </span>
            <span className="hidden md:inline font-hand text-xs text-ink-muted">
              instant desk notes &amp; file drops
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <RoomBadge />
          <ModeToggle />
          <SessionInfoDialog />
        </div>
      </div>
    </Paper>
  )
}
