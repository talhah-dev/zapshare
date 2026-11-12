"use client"

import { useState } from "react"
import { Paper } from "@/components/ui/paper"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Underline } from "@/components/ui/underline"
import { toast } from "sonner"

interface TextEditorProps {
  onSaveText: (content: string) => Promise<void> | void
}

export function TextEditor({ onSaveText }: TextEditorProps) {
  const [content, setContent] = useState("")
  const [isPasting, setIsPasting] = useState(false)

  const charCount = content.length
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  const handleSave = async () => {
    if (!content.trim()) {
      toast.error("Please enter some text to share")
      return
    }

    try {
      await onSaveText(content.trim())
      setContent("")
      toast.success("Text snippet saved successfully")
    } catch {
      return
    }
  }

  const handlePaste = async () => {
    try {
      setIsPasting(true)
      const text = await navigator.clipboard.readText()
      if (text) {
        setContent((prev) => (prev ? `${prev}\n${text}` : text))
        toast.info("Pasted from clipboard")
      } else {
        toast.error("Clipboard is empty")
      }
    } catch {
      toast.error("Clipboard permission was denied or not supported by browser")
    } finally {
      setIsPasting(false)
    }
  }

  const handleClear = () => {
    if (!content) return
    setContent("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault()
      handleSave()
    }
  }

  return (
    <Paper
      stock="paper"
      rules="ruled"
      tape="top"
      tilt={false}
      shadow="paper"
      className="p-5 pt-7 sm:p-6 sm:pt-8 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="pencil" size={18} className="text-ink-you" />
          <h2 className="font-script text-xl font-bold text-foreground">
            <Underline kind="single" tone="blue">
              Write a Quick Note
            </Underline>
          </h2>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>Press</span>
          <KbdGroup>
            <Kbd>Ctrl</Kbd>
            <span>+</span>
            <Kbd>Enter</Kbd>
          </KbdGroup>
          <span>to share</span>
        </span>
      </div>

      <div className="relative">
        <Textarea
          ruled
          autoGrow={false}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type or paste text to share (notes, links, passwords, code)..."
          rows={10}
          className="min-h-[34vh] text-base leading-7 bg-slip/60"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground ll-num">
          <span>
            {charCount} {charCount === 1 ? "char" : "chars"}
          </span>
          <span>•</span>
          <span>
            {wordCount} {wordCount === 1 ? "word" : "words"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {content && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <Icon name="trash" size={14} />
              <span>Clear</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePaste}
            disabled={isPasting}
            className="cursor-pointer"
          >
            <Icon name="clipboard" size={14} />
            <span>Paste</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!content.trim()}
            className="gap-1.5 cursor-pointer"
          >
            <Icon name="send" size={14} />
            <span>Share Text</span>
          </Button>
        </div>
      </div>
    </Paper>
  )
}
