# K1rothic CLI

**An AI coding agent for your terminal.**

Work through changes in your project, review what the agent is doing, and pick up where you left off. Use your own API key, a local model, or a supported subscription from the same terminal interface.

[Русский](README.ru.md) · [Report an issue](https://github.com/k1rothic/k1rothic-cli/issues) · [MIT License](LICENSE)

## Quick start

With Bun 1.4.4 installed, clone the repository and start the app.

```sh
git clone https://github.com/k1rothic/k1rothic-cli.git
cd k1rothic-cli
bun install
bun run dev --standalone
```

To open another project, pass its directory, for example `bun run dev --standalone "../my-project"`. On Windows, use Windows Terminal.

In the app, open `/provider` to connect a provider, choose a model with `/models`, and send your first prompt. For example, ask “Find where this project loads its settings and explain how to verify a change.”

## What’s inside

- **Provider connections.** Bring an API key, connect a local provider such as Ollama or LM Studio, or add a custom gateway. Saved API keys go in your operating system’s credential store.
- **Subscriptions in chat.** Use supported Claude Code, Codex, Antigravity, and Mistral Vibe integrations from the model picker. The official CLI handles its own sign-in. Use `/official` to open that CLI interactively.
- **Sessions and permissions.** Resume a conversation, open multiple sessions in tabs, and review tool permission requests as the agent works.
- **A configurable terminal UI.** Switch themes, see how much of your context window is used, and toggle the pixel beaver under **Settings → Appearance → Pet**.

## Terminal commands

| Command | Action |
| --- | --- |
| `/provider` | Connect providers and manage custom gateways |
| `/models` | Pick a model |
| `/limits` | Check remaining subscription quotas and reset times |
| `/sessions` | Resume a conversation |
| `/tabs` | Show or hide the session tabs |
| `/themes` | Pick a color theme |
| `/settings` | Change interface preferences |
| `/permissions` | Choose whether to review or automatically approve tool requests |

Use **prompt** to review permission requests as they appear. Choose **Allow once**, **Always allow** when offered, or **Reject**. Use **auto-approve** to approve every pending tool request, including requests to access files outside the project or run shell commands. Explicit denials still apply in either mode.

## Build a local executable

Run the build from the repository root.

```sh
bun run --cwd packages/cli build --single --skip-web-ui
```

The terminal-only build places `k1rothic` or `k1rothic.exe` in the platform's `bin` directory under `packages/cli/dist/`.

---

Maintained by [K1rothic](https://github.com/k1rothic).
