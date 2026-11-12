"use client"

import { useState } from "react"
import { Paper } from "@/components/ui/paper"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/ui/icon"
import { Underline } from "@/components/ui/underline"
import { useRoom } from "@/components/providers/room-provider"
import { Hash } from "lucide-react"
import { toast } from "sonner"

export function RoomSidebar() {
  const {
    roomCode,
    isPrivate,
    savedRooms,
    setRoom,
    leaveRoom,
    createRoom,
    removeSavedRoom,
  } = useRoom()

  const [inputCode, setInputCode] = useState("")
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = inputCode.trim().toLowerCase()
    if (!clean) {
      toast.error("Please enter a room code")
      return
    }
    setRoom(clean)
    setInputCode("")
    toast.success(`Joined room #${clean.toUpperCase()}`)
  }

  const handleGenerate = () => {
    const newCode = createRoom()
    setInputCode("")
    toast.success(`Created & joined private room #${newCode}`)
  }

  const handleCopyLink = async (code: string) => {
    try {
      const url = new URL(window.location.origin)
      url.searchParams.set("room", code)
      await navigator.clipboard.writeText(url.toString())
      setCopiedCode(code)
      toast.success(`Copied invite link for room #${code.toUpperCase()}`)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch {
      toast.error("Failed to copy link")
    }
  }

  return (
    <Paper
      stock="pad"
      rules="pad"
      tape="top"
      tilt={-0.35}
      shadow="pad"
      className="p-4 pt-6 sm:p-5 sm:pt-6"
    >
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-sm bg-hi/60 text-ink">
            <Icon name="shield-check" size={18} />
          </div>
          <div>
            <h2 className="font-script text-[1.45rem] leading-none font-bold text-foreground">
              <Underline kind="single" tone="marker">
                Rooms &amp; Spaces
              </Underline>
            </h2>
            <p className="mt-1 text-xs leading-tight text-muted-foreground">
              Private rooms isolate all notes &amp; files
            </p>
          </div>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          className="lg:hidden cursor-pointer"
          aria-label="Toggle rooms sidebar"
        >
          {isMobileOpen ? (
            <Icon name="chevron-up" size={16} />
          ) : (
            <Icon name="chevron-down" size={16} />
          )}
        </Button>
      </div>

      <div className={`space-y-4 pt-1 ${isMobileOpen ? "block" : "hidden lg:block"}`}>
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            Default Space
          </span>

          <button
            type="button"
            onClick={leaveRoom}
            className={`w-full text-left rounded-sm border p-2.5 transition-all cursor-pointer flex items-center justify-between ${
              !isPrivate
                ? "border-check-rule bg-check/85 text-foreground shadow-xs"
                : "border-line-soft bg-slip/60 hover:bg-slip text-muted-foreground"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`flex size-7 shrink-0 items-center justify-center rounded-sm ${
                  !isPrivate ? "bg-green/15 text-green" : "bg-muted text-muted-foreground"
                }`}
              >
                <Icon name="globe" size={15} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-foreground truncate">
                  Public Space
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  Visible to everyone
                </div>
              </div>
            </div>

            {!isPrivate && (
              <Badge variant="secondary" tone="grass" size="sm" className="gap-1 shrink-0">
                <span className="size-1.5 rounded-full bg-green animate-pulse" />
                Active
              </Badge>
            )}
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-1">
              <Icon name="lock" size={12} />
              <span>Private Rooms</span>
            </span>
            {savedRooms.length > 0 && (
              <Badge variant="secondary" size="sm" count={savedRooms.length} />
            )}
          </div>

          {savedRooms.length === 0 ? (
            <div className="rounded-sm border border-dashed border-line p-3 text-center space-y-1 bg-slip/40">
              <p className="text-xs font-bold text-foreground">
                No rooms joined yet
              </p>
              <p className="text-[11px] text-muted-foreground">
                Generate a 6-digit room or enter a code below to start.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
              {savedRooms.map((code, idx) => {
                const isActive = isPrivate && roomCode === code

                return (
                  <div
                    key={code}
                    className={`group flex items-center justify-between rounded-sm border p-2 transition-all ${
                      isActive
                        ? "border-ink-you bg-sticky-blue/65 text-foreground shadow-xs"
                        : "border-line-soft bg-slip/60 hover:bg-slip text-muted-foreground"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setRoom(code)}
                      className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div
                        className={`flex size-6 shrink-0 items-center justify-center rounded-sm ${
                          isActive
                            ? "bg-ink-you text-paper"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Hash className="size-3" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                          <span>Room {idx + 1}</span>
                          <span className="font-mono text-[11px] font-bold text-ink-you uppercase">
                            #{code}
                          </span>
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {isActive ? "Currently viewing" : "Click to enter"}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {isActive ? (
                        <Badge variant="default" size="sm" className="gap-1 font-mono uppercase shrink-0">
                          <Icon name="lock" size={10} />
                          Active
                        </Badge>
                      ) : null}

                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleCopyLink(code)}
                        className="text-muted-foreground hover:text-foreground cursor-pointer"
                        title="Copy invite link"
                      >
                        {copiedCode === code ? (
                          <Icon name="check" size={12} className="text-green" />
                        ) : (
                          <Icon name="share" size={12} />
                        )}
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => {
                          removeSavedRoom(code)
                          toast.info(`Removed room #${code.toUpperCase()} from your list`)
                        }}
                        className="text-muted-foreground hover:text-destructive opacity-80 group-hover:opacity-100 cursor-pointer"
                        title="Remove from saved rooms"
                      >
                        <Icon name="trash" size={12} />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="space-y-2.5 pt-2.5 border-t border-line-soft">
          <form onSubmit={handleJoin} className="space-y-1.5">
            <label className="text-xs font-bold text-foreground block">
              Join Private Room
            </label>
            <div className="flex gap-1.5">
              <Input
                type="text"
                placeholder="6-digit code or name..."
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                className="h-8 text-xs font-mono"
              />
              <Button type="submit" size="sm" className="h-8 px-2.5 gap-1 shrink-0 cursor-pointer">
                <span>Join</span>
                <Icon name="arrow-right" size={13} />
              </Button>
            </div>
          </form>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            className="w-full h-8 gap-1.5 cursor-pointer"
          >
            <Icon name="sparkles" size={14} className="text-marker" />
            <span>Generate 6-Digit Room</span>
          </Button>
        </div>
      </div>
    </Paper>
  )
}
