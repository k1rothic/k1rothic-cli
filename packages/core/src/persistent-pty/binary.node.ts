export const available = true

export async function resolveBinary() {
  return process.env.K1ROTHIC_PTY_BIN || "opencode-pty"
}
