import * as React from "react"
import {
  FileText,
  FileCode,
  FileSpreadsheet,
  FileArchive,
  FileAudio,
  FileVideo,
  FileImage,
  File,
  FileJson,
} from "lucide-react"

export interface FileTypeVisualConfig {
  badge: string
  colorClass: string
  bgClass: string
  borderClass: string
  icon: React.ComponentType<{ className?: string; size?: number | string }>
}

export function getFileTypeConfig(fileName: string, mimeType?: string): FileTypeVisualConfig {
  const ext = (fileName.split(".").pop() || "").toLowerCase()
  const mime = (mimeType || "").toLowerCase()

  // 1. PDF
  if (ext === "pdf" || mime.includes("pdf")) {
    return {
      badge: "PDF",
      colorClass: "text-red-600 dark:text-red-400",
      bgClass: "bg-red-500/10 dark:bg-red-500/20",
      borderClass: "border-red-500/30",
      icon: FileText,
    }
  }

  // 2. Word / Rich Docs
  if (["doc", "docx", "rtf", "odt", "pages"].includes(ext) || mime.includes("word") || mime.includes("officedocument.wordprocessingml")) {
    return {
      badge: ext.toUpperCase() || "DOC",
      colorClass: "text-blue-600 dark:text-blue-400",
      bgClass: "bg-blue-500/10 dark:bg-blue-500/20",
      borderClass: "border-blue-500/30",
      icon: FileText,
    }
  }

  // 3. Excel / Spreadsheets / CSV
  if (["xls", "xlsx", "csv", "tsv", "numbers", "ods"].includes(ext) || mime.includes("sheet") || mime.includes("csv") || mime.includes("excel")) {
    return {
      badge: ext.toUpperCase() || "SHEET",
      colorClass: "text-emerald-600 dark:text-emerald-400",
      bgClass: "bg-emerald-500/10 dark:bg-emerald-500/20",
      borderClass: "border-emerald-500/30",
      icon: FileSpreadsheet,
    }
  }

  // 4. Presentations
  if (["ppt", "pptx", "key", "odp"].includes(ext) || mime.includes("presentation") || mime.includes("powerpoint")) {
    return {
      badge: ext.toUpperCase() || "PPT",
      colorClass: "text-amber-600 dark:text-amber-400",
      bgClass: "bg-amber-500/10 dark:bg-amber-500/20",
      borderClass: "border-amber-500/30",
      icon: FileText,
    }
  }

  // 5. Markdown / Text
  if (["md", "markdown", "txt", "log", "text"].includes(ext)) {
    return {
      badge: ext === "md" || ext === "markdown" ? "MD" : "TXT",
      colorClass: "text-cyan-600 dark:text-cyan-400",
      bgClass: "bg-cyan-500/10 dark:bg-cyan-500/20",
      borderClass: "border-cyan-500/30",
      icon: FileText,
    }
  }

  // 6. JSON / Data configs
  if (["json", "json5", "yaml", "yml", "xml", "toml", "env"].includes(ext)) {
    return {
      badge: ext.toUpperCase(),
      colorClass: "text-amber-500 dark:text-amber-300",
      bgClass: "bg-amber-500/10 dark:bg-amber-500/20",
      borderClass: "border-amber-500/30",
      icon: FileJson,
    }
  }

  // 7. Source Code / Scripts
  if (
    [
      "js", "jsx", "ts", "tsx", "html", "htm", "css", "scss", "sass", "less",
      "py", "java", "c", "cpp", "h", "hpp", "cs", "go", "rs", "php", "rb",
      "sh", "bash", "zsh", "ps1", "sql", "swift", "kt", "dart", "vue", "svelte"
    ].includes(ext)
  ) {
    return {
      badge: ext.toUpperCase(),
      colorClass: "text-violet-600 dark:text-violet-400",
      bgClass: "bg-violet-500/10 dark:bg-violet-500/20",
      borderClass: "border-violet-500/30",
      icon: FileCode,
    }
  }

  // 8. Archives
  if (["zip", "rar", "7z", "tar", "gz", "bz2", "xz", "iso", "dmg"].includes(ext) || mime.includes("zip") || mime.includes("compressed") || mime.includes("tar")) {
    return {
      badge: ext.toUpperCase() || "ZIP",
      colorClass: "text-purple-600 dark:text-purple-400",
      bgClass: "bg-purple-500/10 dark:bg-purple-500/20",
      borderClass: "border-purple-500/30",
      icon: FileArchive,
    }
  }

  // 9. Audio
  if (["mp3", "wav", "ogg", "flac", "aac", "m4a", "wma"].includes(ext) || mime.startsWith("audio/")) {
    return {
      badge: ext.toUpperCase() || "AUDIO",
      colorClass: "text-pink-600 dark:text-pink-400",
      bgClass: "bg-pink-500/10 dark:bg-pink-500/20",
      borderClass: "border-pink-500/30",
      icon: FileAudio,
    }
  }

  // 10. Video
  if (["mp4", "webm", "mov", "mkv", "avi", "wmv", "flv", "m4v"].includes(ext) || mime.startsWith("video/")) {
    return {
      badge: ext.toUpperCase() || "VIDEO",
      colorClass: "text-rose-600 dark:text-rose-400",
      bgClass: "bg-rose-500/10 dark:bg-rose-500/20",
      borderClass: "border-rose-500/30",
      icon: FileVideo,
    }
  }

  // 11. Images without preview or svg
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "ico", "tiff", "avif"].includes(ext) || mime.startsWith("image/")) {
    return {
      badge: ext.toUpperCase() || "IMG",
      colorClass: "text-sky-600 dark:text-sky-400",
      bgClass: "bg-sky-500/10 dark:bg-sky-500/20",
      borderClass: "border-sky-500/30",
      icon: FileImage,
    }
  }

  // Fallback: generic file with extension badge if known
  return {
    badge: ext ? ext.slice(0, 4).toUpperCase() : "FILE",
    colorClass: "text-zinc-600 dark:text-zinc-400",
    bgClass: "bg-zinc-500/10 dark:bg-zinc-500/20",
    borderClass: "border-zinc-500/30",
    icon: File,
  }
}

