"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Desk } from "@/components/ui/desk"
import { Icon } from "@/components/ui/icon"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { TextShareContainer } from "@/components/text/text-share-container"
import { FileShareContainer } from "@/components/files/file-share-container"
import { RoomBanner } from "@/components/room/room-banner"
import { RoomSidebar } from "@/components/room/room-sidebar"
import { useTextMessages } from "@/hooks/use-text-messages"
import { useSharedFiles } from "@/hooks/use-shared-files"

export default function Home() {
  const { messages } = useTextMessages()
  const { files } = useSharedFiles()

  const textCount = messages.length
  const fileCount = files.length

  return (
    <Desk
      lamp
      objects={["coffee", "pencil", "clips", "pins"]}
      className="flex min-h-screen flex-col font-hand"
    >
      <Header />

      <main className="relative z-10 flex-1 py-6 sm:py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
            <aside className="w-full lg:sticky lg:top-20">
              <RoomSidebar />
            </aside>

            <div className="min-w-0 space-y-5">
              <RoomBanner />

              <Tabs defaultValue="text" className="w-full space-y-5">
                <div className="flex items-center justify-center">
                  <TabsList className="grid w-full grid-cols-2 max-w-md">
                    <TabsTrigger
                      value="text"
                      className="gap-2 cursor-pointer"
                    >
                      <Icon name="file-text" size={16} />
                      <span>Text Notes</span>
                      {textCount > 0 && (
                        <Badge
                          variant="secondary"
                          size="sm"
                          count={textCount}
                          className="ml-0.5"
                        />
                      )}
                    </TabsTrigger>
                    <TabsTrigger
                      value="files"
                      className="gap-2 cursor-pointer"
                    >
                      <Icon name="upload" size={16} />
                      <span>Files</span>
                      {fileCount > 0 && (
                        <Badge
                          variant="secondary"
                          size="sm"
                          count={fileCount}
                          className="ml-0.5"
                        />
                      )}
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="text" className="focus-visible:outline-none">
                  <TextShareContainer />
                </TabsContent>

                <TabsContent value="files" className="focus-visible:outline-none">
                  <FileShareContainer />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </Desk>
  )
}
