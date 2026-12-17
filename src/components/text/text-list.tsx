"use client"

import { useMemo, useState } from "react"
import { TextMessageItem } from "@/types/share"
import { TextCard } from "@/components/text/text-card"
import { TextListSkeleton } from "@/components/skeletons/text-list-skeleton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Paper } from "@/components/ui/paper"
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { Icon } from "@/components/ui/icon"
import { StorageIndicator } from "@/components/common/storage-indicator"

interface TextListProps {
  items: TextMessageItem[]
  isLoading?: boolean
  onDelete: (id: string) => void
  onClearAll: () => void
  onTogglePin?: (id: string) => void
}

const sharedEncoder = new TextEncoder()

export function TextList({
  items,
  isLoading = false,
  onDelete,
  onClearAll,
  onTogglePin,
}: TextListProps) {
  const [searchQuery, setSearchQuery] = useState("")

  const totalBytes = useMemo(
    () =>
      items.reduce(
        (acc, item) =>
          acc + (sharedEncoder.encode(item.content).length || item.charCount || 0),
        0
      ),
    [items]
  )

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return items
    return items.filter((item) => item.content.toLowerCase().includes(q))
  }, [items, searchQuery])

  const sortedItems = useMemo(
    () =>
      [...filteredItems].sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1
        if (!a.isPinned && b.isPinned) return 1
        if (b.createdAt === a.createdAt) return 0
        return b.createdAt > a.createdAt ? 1 : -1
      }),
    [filteredItems]
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-script text-xl font-bold tracking-tight text-foreground">
            Shared Notes &amp; Snippets
          </h2>
          {isLoading ? (
            <Skeleton className="h-5 w-7 rounded-full" />
          ) : (
            <Badge variant="secondary" size="sm" count={items.length} />
          )}
          <StorageIndicator
            type="text"
            usedBytes={totalBytes}
            itemsCount={items.length}
          />
        </div>

        {!isLoading && items.length > 0 && (
          <div className="flex items-center gap-2">
            {items.length > 2 && (
              <div className="relative w-44 sm:w-56">
                <Icon
                  name="search"
                  size={14}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground z-10"
                />
                <Input
                  type="text"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pl-8 text-xs"
                />
              </div>
            )}

            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              className="h-8 px-2.5 text-xs text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <Icon name="trash" size={14} />
              <span>Clear All</span>
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <TextListSkeleton />
      ) : items.length === 0 ? (
        <Paper stock="slip" tilt={false} shadow="slip" className="p-2">
          <Empty className="border py-8 md:py-10">
            <EmptyHeader>
              <EmptyMedia pose="write" size={84} />
              <EmptyTitle>No shared text yet</EmptyTitle>
              <EmptyDescription>
                Type or paste notes, URLs, or code on the sheet above to immediately share across any device.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Paper>
      ) : filteredItems.length === 0 ? (
        <Paper stock="slip" tilt={false} shadow="slip" className="p-6 text-center text-sm text-muted-foreground">
          No notes match &ldquo;{searchQuery}&rdquo;.
        </Paper>
      ) : (
        <div className="grid gap-3.5">
          {sortedItems.map((item) => (
            <TextCard
              key={item.id}
              item={item}
              onDelete={onDelete}
              onTogglePin={onTogglePin}
            />
          ))}
        </div>
      )}
    </div>
  )
}
