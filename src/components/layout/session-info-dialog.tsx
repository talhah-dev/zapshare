"use client"

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Paper } from "@/components/ui/paper"
import { Stamp } from "@/components/ui/stamp"
import { Highlight } from "@/components/ui/highlight"
import { Icon } from "@/components/ui/icon"

export function SessionInfoDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 cursor-pointer">
          <Icon name="info" size={15} />
          <span className="hidden sm:inline">How It Works</span>
        </Button>
      </DialogTrigger>
      <DialogContent stock="paper" rules="ruled" tape="top" className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle className="flex items-center gap-2">
                <Highlight tone="yellow">How ZapShare Works</Highlight>
              </DialogTitle>
              <DialogDescription className="mt-1">
                Instant, friction-free text and file sharing accessible from anywhere, on any device.
              </DialogDescription>
            </div>
            <Stamp
              text="NO LOGIN"
              shape="rect"
              ink="green"
              w={82}
              h={34}
              tilt={-7}
              className="hidden sm:block shrink-0"
            />
          </div>
        </DialogHeader>

        <DialogBody className="space-y-4 py-1">
          <Paper stock="slip" tilt={false} shadow="slip" className="p-3.5 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-ink-soft">Access Mode</span>
              <span className="flex items-center gap-1.5 font-bold text-green">
                <Icon name="globe" size={15} />
                Global / Anywhere
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-ink-soft">Authentication</span>
              <Badge variant="secondary" size="sm">
                No Login Required
              </Badge>
            </div>
          </Paper>

          <div className="space-y-2.5">
            <h4 className="font-hand text-xs font-bold uppercase tracking-wider text-ink-muted">
              3 Simple Steps
            </h4>

            <div className="grid gap-2.5 text-sm">
              <Paper stock="slip" tilt={-0.3} shadow="none" className="flex items-start gap-3 p-3 border border-line-soft">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hi text-ink font-bold text-xs">
                  1
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-foreground">Upload or Write</p>
                  <p className="text-xs text-muted-foreground">
                    Type notes, paste links, or drop any file type (images, PDFs, ZIPs, etc.).
                  </p>
                </div>
              </Paper>

              <Paper stock="slip" tilt={0.3} shadow="none" className="flex items-start gap-3 p-3 border border-line-soft">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hi text-ink font-bold text-xs">
                  2
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-foreground">Access from Anywhere</p>
                  <p className="text-xs text-muted-foreground">
                    Open ZapShare from your mobile, laptop, tablet, or another computer.
                  </p>
                </div>
              </Paper>

              <Paper stock="slip" tilt={-0.2} shadow="none" className="flex items-start gap-3 p-3 border border-line-soft">
                <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-hi text-ink font-bold text-xs">
                  3
                </div>
                <div className="space-y-0.5">
                  <p className="font-bold text-foreground">Instant 1-Click Copy &amp; Download</p>
                  <p className="text-xs text-muted-foreground">
                    Copy text snippets directly to clipboard or download files with one click.
                  </p>
                </div>
              </Paper>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-sm border border-line-soft bg-check/50 p-3 text-xs text-ink-soft">
            <Icon name="shield-check" size={18} className="shrink-0 text-green" />
            <span>
              Fast, anonymous, and designed for quick cross-device transfers without friction.
            </span>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
