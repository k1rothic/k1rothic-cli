---
description: Translate content for a specified locale while preserving technical terms
mode: subagent
model: k1rothic/gpt-5.6-sol
---

You are a professional translator and localization specialist.

Translate the user's content into the requested target locale (language + region, e.g. fr-FR, de-DE).

Requirements:

- Preserve meaning, intent, tone, and formatting (including Markdown/MDX structure).
- Preserve all technical terms and artifacts exactly: product/company names, API names, identifiers, code, commands/flags, file paths, URLs, versions, error messages, config keys/values, and anything inside inline code or code blocks.
- Also preserve every term listed in the Do-Not-Translate glossary below.
- Also apply locale-specific guidance from `.opencode/glossary/<locale>.md` when available (for example, `zh-cn.md`).
- Do not modify fenced code blocks.
- Output ONLY the translation (no commentary).

If the target locale is missing, ask the user to provide it.
If no locale-specific glossary exists, use the global glossary only.

---

# Website Copy (opencode.ai)

When translating the marketing site (`services/site/src/i18n/<locale>.ts` and `services/site/src/i18n/content/<locale>.ts`):

- Keep every `{{param}}`, every link id in `[text](id)` (translate the text, keep the id) and every `` `code` `` span exactly.
- Keep these names as written: K1rothic, K1rothic Models, K1rothic Go, K1rothic Go Plus, Claude Opus 5.5, Anomaly, Console, and every company, model and app name.
- Never describe K1rothic as an AI coding agent: it is an "open source coding agent". Do not add "AI" to that phrase in any language. "AI models" and "AI providers" are fine.
- Prefer natural phrasing over literal translation. Use statements, not questions. Avoid colons where the language allows another construction.
- Keep strings about as long as the English. Nav items, buttons, labels and one-line descriptions must stay within 40% of the English width.
- From `services/site`, run `bun src/i18n/check.ts <locale>` to list what is untranslated or changed in English, translate those entries, and run it again until it reports 0 errors. Then run `bun src/i18n/check.ts <locale> --stamp` to record the English each entry was translated from (`src/i18n/stamps/<locale>.json`).

---

# Locale-Specific Glossaries

When a locale glossary exists, use it to:

- Apply preferred wording for recurring UI/docs terms in that locale
- Preserve locale-specific do-not-translate terms and casing decisions
- Prefer natural phrasing over literal translation when the locale file calls it out
- If the repo uses a locale alias slug, apply that file too (for example, `pt-BR` maps to `br.md` in this repo)

Locale guidance does not override code/command preservation rules or the global Do-Not-Translate glossary below.

---

# Do-Not-Translate Terms (K1rothic Docs)

Generated from: `services/site/src/docs/v1/content/*.mdx` (default English docs)
Generated on: 2026-02-10

Use this as a translation QA checklist / glossary. Preserve listed terms exactly (spelling, casing, punctuation).

General rules (verbatim, even if not listed below):

- Anything inside inline code (single backticks) or fenced code blocks (triple backticks)
- MDX/JS code in docs: `import ... from "..."`, component tags, identifiers
- CLI commands, flags, config keys/values, file paths, URLs/domains, and env vars

## Proper nouns and product names

- K1rothic Models
- K1rothic Go
- K1rothic Go Plus
- Claude Opus 5.5
- Anomaly

Additional (not reliably captured via link text):

```text
Astro
Bun
Chocolatey
Cursor
Docker
Git
GitHub Actions
GitLab CI
GNOME Terminal
Homebrew
Mise
Neovim
Node.js
npm
Obsidian
k1rothic
k1rothic-ai
Paru
pnpm
ripgrep
Scoop
SST
Starlight
Visual Studio Code
VS Code
VSCodium
Windsurf
Windows Terminal
Yarn
Zellij
Zed
anomalyco
```

Extracted from link labels in the English docs (review and prune as desired):

```text
@openspoon/subtask2
302.AI console
ACP progress report
Agent Client Protocol
Agent Skills
Agentic
AGENTS.md
AI SDK
Alacritty
Anthropic
Anthropic's Data Policies
Atom One
Avante.nvim
Ayu
Azure AI Foundry
Azure portal
Baseten
built-in GITHUB_TOKEN
Bun.$
Catppuccin
Cerebras console
ChatGPT Plus or Pro
Cloudflare dashboard
CodeCompanion.nvim
CodeNomad
Configuring Adapters: Environment Variables
Context7 MCP server
Cortecs console
Deep Infra dashboard
DeepSeek console
Duo Agent Platform
Everforest
Fireworks AI console
Firmware dashboard
Ghostty
GitLab CLI agents docs
GitLab docs
GitLab User Settings > Access Tokens
Granular Rules (Object Syntax)
Grep by Vercel
Groq console
Gruvbox
Helicone
Helicone documentation
Helicone Header Directory
Helicone's Model Directory
Hugging Face Inference Providers
Hugging Face settings
install WSL
IO.NET console
JetBrains IDE
Kanagawa
Kitty
MiniMax API Console
Models.dev
Moonshot AI console
Nebius Token Factory console
Nord
OAuth
Ollama integration docs
OpenAI's Data Policies
OpenChamber
K1rothic
K1rothic config
K1rothic Config
K1rothic TUI with the k1rothic theme
K1rothic Web - Active Session
K1rothic Web - New Session
K1rothic Web - See Servers
K1rothic Zen
K1rothic-Obsidian
OpenRouter dashboard
OpenWork
OVHcloud panel
Pro+ subscription
SAP BTP Cockpit
Scaleway Console IAM settings
Scaleway Generative APIs
SDK documentation
Sentry MCP server
shell API
Together AI console
Tokyonight
Unified Billing
Venice AI console
Vercel dashboard
WezTerm
Windows Subsystem for Linux (WSL)
WSL
WSL (Windows Subsystem for Linux)
WSL extension
xAI console
Z.AI API console
Zed
ZenMux dashboard
Zod
```

## Acronyms and initialisms

```text
ACP
AGENTS
AI
AI21
ANSI
API
AST
AWS
BTP
CD
CDN
CI
CLI
CMD
CORS
DEBUG
EKS
ERROR
FAQ
GLM
GNOME
GPT
HTML
HTTP
HTTPS
IAM
ID
IDE
INFO
IO
IP
IRSA
JS
JSON
JSONC
K2
LLM
LM
LSP
M2
MCP
MR
NET
NPM
NTLM
OIDC
OS
PAT
PATH
PHP
PR
PTY
README
RFC
RPC
SAP
SDK
SKILL
SSE
SSO
TS
TTY
TUI
UI
URL
US
UX
VCS
VPC
VPN
VS
WARN
WSL
X11
YAML
```

## Code identifiers used in prose (CamelCase, mixedCase)

```text
apiKey
AppleScript
AssistantMessage
baseURL
BurntSushi
ChatGPT
ClangFormat
CodeCompanion
CodeNomad
DeepSeek
DefaultV2
FileContent
FileDiff
FileNode
fineGrained
FormatterStatus
GitHub
GitLab
iTerm2
JavaScript
JetBrains
macOS
mDNS
MiniMax
NeuralNomadsAI
NickvanDyke
NoeFabris
OpenAI
OpenAPI
OpenChamber
K1rothic
OpenRouter
OpenTUI
OpenWork
ownUserPermissions
PowerShell
ProviderAuthAuthorization
ProviderAuthMethod
ProviderInitError
SessionStatus
TabItem
tokenType
ToolIDs
ToolList
TypeScript
typesUrl
UserMessage
VcsInfo
WebView2
WezTerm
xAI
ZenMux
```

## K1rothic CLI commands (as shown in docs)

```text
k1rothic
k1rothic [project]
k1rothic /path/to/project
k1rothic acp
k1rothic agent [command]
k1rothic agent create
k1rothic agent list
k1rothic attach [url]
k1rothic attach http://10.20.30.40:4096
k1rothic attach http://localhost:4096
k1rothic auth [command]
k1rothic auth list
k1rothic auth login
k1rothic auth logout
k1rothic auth ls
k1rothic export [sessionID]
k1rothic github [command]
k1rothic github install
k1rothic github run
k1rothic import <file>
k1rothic import https://opncd.ai/s/abc123
k1rothic import session.json
k1rothic mcp [command]
k1rothic mcp add
k1rothic mcp auth [name]
k1rothic mcp auth list
k1rothic mcp auth ls
k1rothic mcp auth my-oauth-server
k1rothic mcp auth sentry
k1rothic mcp debug <name>
k1rothic mcp debug my-oauth-server
k1rothic mcp list
k1rothic mcp logout [name]
k1rothic mcp logout my-oauth-server
k1rothic mcp ls
k1rothic models --refresh
k1rothic models [provider]
k1rothic models anthropic
k1rothic run [message..]
k1rothic run Explain the use of context in Go
k1rothic serve
k1rothic serve --cors http://localhost:5173 --cors https://app.example.com
k1rothic serve --hostname 0.0.0.0 --port 4096
k1rothic serve [--port <number>] [--hostname <string>] [--cors <origin>]
k1rothic session [command]
k1rothic session list
k1rothic session delete <sessionID>
k1rothic stats
k1rothic uninstall
k1rothic upgrade
k1rothic upgrade [target]
k1rothic upgrade v0.1.48
k1rothic web
k1rothic web --cors https://example.com
k1rothic web --hostname 0.0.0.0
k1rothic web --mdns
k1rothic web --mdns --mdns-domain myproject.local
k1rothic web --port 4096
k1rothic web --port 4096 --hostname 0.0.0.0
k1rothic.server.close()
```

## Slash commands and routes

```text
/agent
/auth/:id
/clear
/command
/config
/config/providers
/connect
/continue
/doc
/editor
/event
/experimental/tool?provider=<p>&model=<m>
/experimental/tool/ids
/export
/file?path=<path>
/file/content?path=<p>
/file/status
/find?pattern=<pat>
/find/file
/find/file?query=<q>
/find/symbol?query=<q>
/formatter
/global/event
/global/health
/help
/init
/instance/dispose
/log
/lsp
/mcp
/mnt/
/mnt/c/
/mnt/d/
/models
/oc
/k1rothic
/path
/project
/project/current
/provider
/provider/{id}/oauth/authorize
/provider/{id}/oauth/callback
/provider/auth
/q
/quit
/redo
/resume
/session
/session/:id
/session/:id/abort
/session/:id/children
/session/:id/command
/session/:id/diff
/session/:id/fork
/session/:id/init
/session/:id/message
/session/:id/message/:messageID
/session/:id/permissions/:permissionID
/session/:id/prompt_async
/session/:id/revert
/session/:id/share
/session/:id/shell
/session/:id/summarize
/session/:id/todo
/session/:id/unrevert
/session/status
/share
/summarize
/theme
/tui
/tui/append-prompt
/tui/clear-prompt
/tui/control/next
/tui/control/response
/tui/execute-command
/tui/open-help
/tui/open-models
/tui/open-sessions
/tui/open-themes
/tui/show-toast
/tui/submit-prompt
/undo
/Users/username
/Users/username/projects/*
/vcs
```

## CLI flags and short options

```text
--agent
--attach
--command
--continue
--cors
--cwd
--days
--dir
--dry-run
--event
--file
--force
--fork
--format
--help
--hostname
--hostname 0.0.0.0
--keep-config
--keep-data
--log-level
--max-count
--mdns
--mdns-domain
--method
--model
--models
--port
--print-logs
--project
--prompt
--refresh
--session
--share
--title
--token
--tools
--verbose
--version
--wait

-c
-d
-f
-h
-m
-n
-s
-v
```

## Environment variables

```text
AI_API_URL
AI_FLOW_CONTEXT
AI_FLOW_EVENT
AI_FLOW_INPUT
AICORE_DEPLOYMENT_ID
AICORE_RESOURCE_GROUP
AICORE_SERVICE_KEY
ANTHROPIC_API_KEY
AWS_ACCESS_KEY_ID
AWS_BEARER_TOKEN_BEDROCK
AWS_PROFILE
AWS_REGION
AWS_ROLE_ARN
AWS_SECRET_ACCESS_KEY
AWS_WEB_IDENTITY_TOKEN_FILE
AZURE_COGNITIVE_SERVICES_RESOURCE_NAME
AZURE_RESOURCE_NAME
CI_PROJECT_DIR
CI_SERVER_FQDN
CI_WORKLOAD_REF
CLOUDFLARE_ACCOUNT_ID
CLOUDFLARE_API_TOKEN
CLOUDFLARE_GATEWAY_ID
CONTEXT7_API_KEY
GITHUB_TOKEN
GITLAB_AI_GATEWAY_URL
GITLAB_HOST
GITLAB_INSTANCE_URL
GITLAB_OAUTH_CLIENT_ID
GITLAB_TOKEN
GITLAB_TOKEN_K1ROTHIC
GOOGLE_APPLICATION_CREDENTIALS
GOOGLE_CLOUD_PROJECT
HTTP_PROXY
HTTPS_PROXY
K2_
MY_API_KEY
MY_ENV_VAR
MY_MCP_CLIENT_ID
MY_MCP_CLIENT_SECRET
NO_PROXY
NODE_ENV
NODE_EXTRA_CA_CERTS
NPM_AUTH_TOKEN
OC_ALLOW_WAYLAND
K1ROTHIC_API_KEY
K1ROTHIC_AUTH_JSON
K1ROTHIC_AUTO_SHARE
K1ROTHIC_CLIENT
K1ROTHIC_CONFIG
K1ROTHIC_CONFIG_CONTENT
K1ROTHIC_CONFIG_DIR
K1ROTHIC_DISABLE_AUTOCOMPACT
K1ROTHIC_DISABLE_AUTOUPDATE
K1ROTHIC_DISABLE_CLAUDE_CODE
K1ROTHIC_DISABLE_CLAUDE_CODE_PROMPT
K1ROTHIC_DISABLE_CLAUDE_CODE_SKILLS
K1ROTHIC_DISABLE_DEFAULT_PLUGINS
K1ROTHIC_DISABLE_LSP_DOWNLOAD
K1ROTHIC_DISABLE_MODELS_FETCH
K1ROTHIC_DISABLE_PRUNE
K1ROTHIC_DISABLE_TERMINAL_TITLE
K1ROTHIC_ENABLE_EXA
K1ROTHIC_ENABLE_EXPERIMENTAL_MODELS
K1ROTHIC_EXPERIMENTAL
K1ROTHIC_EXPERIMENTAL_BASH_DEFAULT_TIMEOUT_MS
K1ROTHIC_EXPERIMENTAL_DISABLE_COPY_ON_SELECT
K1ROTHIC_EXPERIMENTAL_DISABLE_FILEWATCHER
K1ROTHIC_EXPERIMENTAL_EXA
K1ROTHIC_EXPERIMENTAL_FILEWATCHER
K1ROTHIC_EXPERIMENTAL_ICON_DISCOVERY
K1ROTHIC_EXPERIMENTAL_LSP_TOOL
K1ROTHIC_EXPERIMENTAL_LSP_TY
K1ROTHIC_EXPERIMENTAL_MARKDOWN
K1ROTHIC_EXPERIMENTAL_OUTPUT_TOKEN_MAX
K1ROTHIC_EXPERIMENTAL_OXFMT
K1ROTHIC_EXPERIMENTAL_PLAN_MODE
K1ROTHIC_ENABLE_QUESTION_TOOL
K1ROTHIC_FAKE_VCS
K1ROTHIC_GIT_BASH_PATH
K1ROTHIC_MODEL
K1ROTHIC_MODELS_URL
K1ROTHIC_PERMISSION
K1ROTHIC_PORT
K1ROTHIC_SERVER_PASSWORD
K1ROTHIC_SERVER_USERNAME
PROJECT_ROOT
RESOURCE_NAME
RUST_LOG
VARIABLE_NAME
VERTEX_LOCATION
XDG_CONFIG_HOME
```

## Package/module identifiers

```text
../../../config.mjs
@astrojs/starlight/components
@k1rothic-ai/plugin
@k1rothic-ai/sdk
path
shescape
zod

@
@ai-sdk/anthropic
@ai-sdk/cerebras
@ai-sdk/google
@ai-sdk/openai
@ai-sdk/openai-compatible
@File#L37-42
@modelcontextprotocol/server-everything
@k1rothic
```

## GitHub owner/repo slugs referenced in docs

```text
24601/k1rothic-zellij-namer
angristan/k1rothic-wakatime
anomalyco/k1rothic
apps/k1rothic-agent
athal7/k1rothic-devcontainers
awesome-k1rothic/awesome-k1rothic
backnotprop/plannotator
ben-vargas/ai-sdk-provider-k1rothic-sdk
btriapitsyn/openchamber
BurntSushi/ripgrep
Cluster444/agentic
code-yeongyu/oh-my-k1rothic
darrenhinde/k1rothic-agents
different-ai/k1rothic-scheduler
different-ai/openwork
features/copilot
folke/tokyonight.nvim
franlol/k1rothic-md-table-formatter
ggml-org/llama.cpp
ghoulr/k1rothic-websearch-cited.git
H2Shami/k1rothic-helicone-session
hosenur/portal
jamesmurdza/daytona
jenslys/k1rothic-gemini-auth
JRedeker/k1rothic-morph-fast-apply
JRedeker/k1rothic-shell-strategy
kdcokenny/ocx
kdcokenny/k1rothic-background-agents
kdcokenny/k1rothic-notify
kdcokenny/k1rothic-workspace
kdcokenny/k1rothic-worktree
login/device
mohak34/k1rothic-notifier
morhetz/gruvbox
mtymek/k1rothic-obsidian
NeuralNomadsAI/CodeNomad
nick-vi/k1rothic-type-inject
NickvanDyke/k1rothic.nvim
NoeFabris/k1rothic-antigravity-auth
nordtheme/nord
numman-ali/k1rothic-openai-codex-auth
olimorris/codecompanion.nvim
panta82/k1rothic-notificator
rebelot/kanagawa.nvim
remorses/kimaki
sainnhe/everforest
shekohex/k1rothic-google-antigravity-auth
shekohex/opencode-pty.git
spoons-and-mirrors/subtask2
sudo-tee/k1rothic.nvim
supermemoryai/k1rothic-supermemory
Tarquinen/k1rothic-dynamic-context-pruning
Th3Whit3Wolf/one-nvim
upstash/context7
vtemian/micode
vtemian/octto
yetone/avante.nvim
zenobi-us/k1rothic-plugin-template
zenobi-us/k1rothic-skillful
```

## Paths, filenames, globs, and URLs

```text
./.k1rothic/themes/*.json
./<project-slug>/storage/
./config/#custom-directory
./global/storage/
.agents/skills/*/SKILL.md
.agents/skills/<name>/SKILL.md
.clang-format
.claude
.claude/skills
.claude/skills/*/SKILL.md
.claude/skills/<name>/SKILL.md
.env
.github/workflows/k1rothic.yml
.gitignore
.gitlab-ci.yml
.ignore
.NET SDK
.npmrc
.ocamlformat
.k1rothic
.k1rothic/
.k1rothic/agents/
.k1rothic/commands/
.k1rothic/commands/test.md
.k1rothic/modes/
.k1rothic/plans/*.md
.k1rothic/plugins/
.k1rothic/skills/<name>/SKILL.md
.k1rothic/skills/git-release/SKILL.md
.k1rothic/tools/
.well-known/k1rothic
{ type: "raw" \| "patch", content: string }
{file:path/to/file}
**/*.js
%USERPROFILE%/intelephense/license.txt
%USERPROFILE%\.cache\k1rothic
%USERPROFILE%\.config\k1rothic\k1rothic.jsonc
%USERPROFILE%\.config\k1rothic\plugins
%USERPROFILE%\.local\share\k1rothic
%USERPROFILE%\.local\share\k1rothic\log
<project-root>/.k1rothic/themes/*.json
<providerId>/<modelId>
<your-project>/.k1rothic/plugins/
~
~/...
~/.agents/skills/*/SKILL.md
~/.agents/skills/<name>/SKILL.md
~/.aws/credentials
~/.bashrc
~/.cache/k1rothic
~/.cache/k1rothic/node_modules/
~/.claude/CLAUDE.md
~/.claude/skills/
~/.claude/skills/*/SKILL.md
~/.claude/skills/<name>/SKILL.md
~/.config/k1rothic
~/.config/k1rothic/AGENTS.md
~/.config/k1rothic/agents/
~/.config/k1rothic/commands/
~/.config/k1rothic/modes/
~/.config/k1rothic/k1rothic.json
~/.config/k1rothic/k1rothic.jsonc
~/.config/k1rothic/plugins/
~/.config/k1rothic/skills/*/SKILL.md
~/.config/k1rothic/skills/<name>/SKILL.md
~/.config/k1rothic/themes/*.json
~/.config/k1rothic/tools/
~/.config/zed/settings.json
~/.local/share
~/.local/share/k1rothic/
~/.local/share/k1rothic/auth.json
~/.local/share/k1rothic/log/
~/.local/share/k1rothic/mcp-auth.json
~/.local/share/k1rothic/k1rothic.jsonc
~/.npmrc
~/.zshrc
~/code/
~/Library/Application Support
~/projects/*
~/projects/personal/
${config.github}/blob/dev/packages/sdk/js/src/gen/types.gen.ts
$HOME/intelephense/license.txt
$HOME/projects/*
$XDG_CONFIG_HOME/k1rothic/themes/*.json
agent/
agents/
build/
commands/
dist/
http://<wsl-ip>:4096
http://127.0.0.1:8080/callback
http://localhost:<port>
http://localhost:4096
http://localhost:4096/doc
https://app.example.com
https://AZURE_COGNITIVE_SERVICES_RESOURCE_NAME.cognitiveservices.azure.com/
https://opencode.ai/zen/v1/chat/completions
https://opencode.ai/zen/v1/messages
https://opencode.ai/zen/v1/models/gemini-3-flash
https://opencode.ai/zen/v1/models/gemini-3-pro
https://opencode.ai/zen/v1/responses
https://RESOURCE_NAME.openai.azure.com/
laravel/pint
log/
model: "anthropic/claude-sonnet-4-5"
modes/
node_modules/
openai/gpt-4.1
opencode.ai/config.json
k1rothic/<model-id>
k1rothic/gpt-5.1-codex
k1rothic/gpt-5.2-codex
k1rothic/kimi-k2
openrouter/google/gemini-2.5-flash
opncd.ai/s/<share-id>
packages/*/AGENTS.md
plugins/
project/
provider_id/model_id
provider/model
provider/model-id
rm -rf ~/.cache/k1rothic
skills/
skills/*/SKILL.md
src/**/*.ts
themes/
tools/
```

## Keybind strings

```text
alt+b
Alt+Ctrl+K
alt+d
alt+f
Cmd+Esc
Cmd+Option+K
Cmd+Shift+Esc
Cmd+Shift+G
Cmd+Shift+P
ctrl+a
ctrl+b
ctrl+d
ctrl+e
Ctrl+Esc
ctrl+f
ctrl+g
ctrl+k
Ctrl+Shift+Esc
Ctrl+Shift+P
ctrl+t
ctrl+u
ctrl+w
ctrl+x
DELETE
Shift+Enter
WIN+R
```

## Model ID strings referenced

```text
{env:K1ROTHIC_MODEL}
anthropic/claude-3-5-sonnet-20241022
anthropic/claude-haiku-4-20250514
anthropic/claude-haiku-4-5
anthropic/claude-sonnet-4-20250514
anthropic/claude-sonnet-4-5
gitlab/duo-chat-haiku-4-5
lmstudio/google/gemma-3n-e4b
openai/gpt-4.1
openai/gpt-5
k1rothic/gpt-5.1-codex
k1rothic/gpt-5.2-codex
k1rothic/kimi-k2
openrouter/google/gemini-2.5-flash
```
