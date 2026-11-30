import type { SessionMessageInfo } from "@k1rothic/client"

/** A local, editable brief using visible conversation text and recorded file changes. */
export function handoffDraft(title: string | undefined, history: readonly SessionMessageInfo[], boundary?: string) {
  const messages = history.filter((message) => !boundary || message.id < boundary)
  const users = messages.flatMap((message) => (message.type === "user" && message.text.trim() ? [message.text] : []))
  const assistants = messages.filter((message) => message.type === "assistant")
  const recap = messages.findLast((message) => message.type === "compaction" && message.status === "completed")
  const reply = assistants.findLast((message) =>
    message.content.some((part) => part.type === "text" && part.text.trim()),
  )
  const files = [...new Set(assistants.flatMap((message) => message.snapshot?.files ?? []))]
  const excerpt = (text: string, max: number) => (text.length > max ? text.slice(0, max).trimEnd() + "…" : text.trim())
  const requests = [...new Set([users[0], ...users.slice(-2)])]
  return [
    title ? `Continue work on: ${title}` : "Continue work from the previous chat.",
    ...requests.flatMap((text) => (text ? [`Request:\n${excerpt(text, 700)}`] : [])),
    recap?.type === "compaction" && recap.status === "completed" && `Earlier summary:\n${excerpt(recap.summary, 1200)}`,
    reply &&
      `Latest response:\n${excerpt(reply.content.flatMap((part) => (part.type === "text" ? [part.text] : [])).join("\n"), 1200)}`,
    files.length > 0 &&
      `Changed files:\n${files.slice(0, 24).join("\n")}${files.length > 24 ? `\n… and ${files.length - 24} more` : ""}`,
  ]
    .filter(Boolean)
    .join("\n\n")
}
