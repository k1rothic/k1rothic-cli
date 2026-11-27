import type { FileDiffInfo, SessionMessageInfo, SessionStatus } from "@k1rothic/client/promise"

export type SessionDocument = {
  sessionID: string
  messages: SessionMessageInfo[]
  status: SessionStatus
  diffs: FileDiffInfo[]
}
