"use client"

import { useState } from "react"
import { Paper } from "@/components/ui/paper"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Underline } from "@/components/ui/underline"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

interface TextEditorProps {
  onSaveText: (content: string) => Promise<void> | void
}

export function TextEditor({ onSaveText }: TextEditorProps) {
  const [content, setContent] = useState("")
  const [isPasting, setIsPasting] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const charCount = content.length
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  const handleSave = async () => {
    if (isSubmitting) return

    if (!content.trim()) {
      toast.error("Please enter some text to share")
      return
    }

    try {
      setIsSubmitting(true)
      await onSaveText(content.trim())
      setContent("")
      toast.success("Text snippet saved successfully")
    } catch {
      // Error handled by query/mutation toasts
      return
    } finally {
      setIsSubmitting(false)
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
    if (!content || isSubmitting) return
    setContent("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Send on Enter (plain Enter or Ctrl/Cmd + Enter)
    // Hold Shift + Enter to create a new line
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      void handleSave()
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

        <div className="hidden sm:inline-flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span>Press</span>
            <KbdGroup>
              <Kbd>Enter</Kbd>
            </KbdGroup>
            <span>to send</span>
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1 text-[11px] opacity-80">
            <KbdGroup>
              <Kbd>Shift</Kbd>
              <span>+</span>
              <Kbd>Enter</Kbd>
            </KbdGroup>
            <span>for new line</span>
          </span>
        </div>
      </div>

      <div className="relative">
        <Textarea
          ruled
          autoGrow={false}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSubmitting}
          placeholder="Type or paste text to share (press Enter to send, Shift+Enter for new line)..."
          rows={10}
          className="min-h-[34vh] text-base leading-7 bg-slip/60 disabled:opacity-60"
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
              disabled={isSubmitting}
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
            disabled={isPasting || isSubmitting}
            className="cursor-pointer"
          >
            <Icon name="clipboard" size={14} />
            <span>{isPasting ? "Pasting..." : "Paste"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={!content.trim() || isSubmitting}
            className="gap-1.5 cursor-pointer min-w-[105px]"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Icon name="send" size={14} />
                <span>Share Text</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Paper>
  )
}
