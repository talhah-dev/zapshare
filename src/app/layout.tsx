import type { Metadata } from "next"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { QueryProvider } from "@/components/providers/query-provider"
import { RoomProvider } from "@/components/providers/room-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { InkProvider } from "@/lib/ink/react"

export const metadata: Metadata = {
  title: "ZapShare - Instant Text & File Sharing Anywhere",
  description:
    "Upload and download text notes, images, and files instantly from any device, anywhere. No accounts required.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased font-sans">
      <head>
        <meta name="color-scheme" content="light dark" />
        <link rel="dns-prefetch" href="https://kevintngo.github.io" />
        <link rel="preconnect" href="https://kevintngo.github.io" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://kevintngo.github.io/looseleaf/fonts/kevin-sans.css"
          data-ll-fonts=""
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <InkProvider textures={true}>
            <QueryProvider>
              <RoomProvider>
                <TooltipProvider>
                  {children}
                  <Toaster decoration="tape" position="bottom-right" />
                </TooltipProvider>
              </RoomProvider>
            </QueryProvider>
          </InkProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
