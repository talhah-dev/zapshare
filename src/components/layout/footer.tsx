import { Paper } from "@/components/ui/paper"
import { Icon } from "@/components/ui/icon"
import { Mascot } from "@/components/ui/mascot"

export function Footer() {
  return (
    <Paper
      as="footer"
      stock="kraft"
      tilt={false}
      shadow="none"
      className="mt-auto border-t border-line-soft py-4 text-sm text-ink-soft"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2.5">
          <Mascot pose="wave" size={30} shadow={false} className="hidden sm:block" />
          <span className="font-script text-xl font-bold text-foreground">ZapShare</span>
          <span className="text-xs text-ink-muted">• paper-simple cross-device sharing</span>
        </div>

        <div className="flex items-center gap-4 text-xs font-hand">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="shield-check" size={15} className="text-green" />
            No accounts required
          </span>
        </div>
      </div>
    </Paper>
  )
}
