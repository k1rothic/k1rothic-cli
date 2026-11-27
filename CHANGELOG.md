# Changelog

Release notes for the V2 codebase, newest first.

## v2.4.1 — 2026-11-23

### Highlights

- **macOS 12 Session Fix**: K1rothic can save assistant messages again on the older SQLite version included with macOS 12.
- **Config-Only Providers Show Their Models**: Providers you set up only in your config, such as Ollama, now show their models in `/models` without a `/connect` login.
- **Unread `/btw` Answers**: When a side question finishes behind another side-panel tab, its tab shows an unread dot until you open it.

### Core

#### Improvements

- With `experimental.model_speeds` enabled, model service tiers are exposed as remembered speeds instead of separate model-picker entries.

#### Bug fixes

- Fixed assistant messages failing to save on macOS 12 because its system SQLite does not support the JSON operator used in v2.4.0.
- Fixed compaction retaining more recent history than `keep.tokens`, including when a single newest message already exceeds the allowance.
- Fixed occasional extra cache cost in long goal sessions after a compaction.

### TUI

#### Improvements

- With `experimental.model_speeds` enabled, `/speed` and `/fast` list the current model’s service tiers and relative prices. The `speed.list` and `speed.cycle` keybinds are available without default bindings.

#### Bug fixes

- Fixed `/models` hiding models from config-only providers such as Ollama when no `/connect` login exists.

### Desktop

#### Improvements

- With `experimental.model_speeds` enabled, models with service tiers have a speed dropdown beside the variant selector; `/speed` cycles through the available speeds.
- Layout choices in Settings now use consistent navigation-card previews and accent styling.

#### Bug fixes

- Fixed `/btw` answers completed behind another side-panel tab providing no unread indication. The tab now shows a dot until viewed.
- Fixed the timeline, Home list, file viewers and tool output adding invisible or oversized stops to keyboard Tab navigation. They remain focusable by clicking for keyboard scrolling.
- Fixed unwanted focus rings around clicked Settings pages, error details, What’s New and the terminal, and corrected the split button’s focus-ring corners.
- Fixed folder paths showing middle-truncation markers unnecessarily at fractional UI zoom levels.

### SDK

#### Bug fixes

- An aborted shared event subscription now stops immediately even when the source has already completed or failed with buffered events remaining. Thanks @chirag127.

### Extensions

#### Improvements

- Effect and Promise plugins can create, list and delete automations through `ctx.experimental.automation.{create,list,delete}`.
- `@opencode/plugin` now supports `@opentui/core` and `@opentui/solid` from version 0.8.0, allowing plugins capped below OpenTUI 0.9 to install again.

## v2.4.0 — 2026-11-23

### Highlights

- **Built-In Desktop Browser**: Import your sign-ins and browsing history from Chrome, Edge, Firefox or Safari, and add extensions from Chromium browsers or the Chrome and Edge stores. Everything stays in one persistent desktop profile: chat links open signed in, your tabs survive restarts and the agent can read and drive the same pages without you switching apps.
- **Automations**: Ask the agent to run a prompt, a script or a shell command on a timer, on a cron schedule or when an MCP server sends an event, and manage them with `/automation`. Set `"automations": false` in your config if you don't want them.
- **Generate Videos**: When a connected provider has a video model, the agent can make videos with `generate_video`. It keeps working while the video renders and saves the files into your workspace when they're ready.
- **New TUI Look**: The TUI's new designs are on by default, and the `opencode` theme is the new one. Pick `opencode-classic` in **Theme** to keep the previous colors.
- **Windows Taskbar Status**: On Windows, the taskbar button shows session progress, counts sessions that need you and flashes when a permission or question is waiting.

### Upgrade notes

- **Image tool renamed.** `experimental_image_generate` is now `generate_image`. Permission rules with the old name are mapped automatically, but saved "always allow" approvals are not, so it asks again once.
- **Plugins that follow a version now update on their own.** A plugin written as `name@latest`, a version range (such as `name@^1.2.0`), a Git branch or a Git `semver:` range is checked on startup and every 24 hours, and a newer match is installed and reloaded. Ranges never leave their range, and if a new version fails to load the previous one keeps running. A bare `name`, an exact version, another tag such as `@next`, a Git tag or a commit hash doesn't update itself; `opencode plugin update` still updates those by hand.
- **GitHub Copilot no longer reads `GITHUB_TOKEN`.** Set `COPILOT_GITHUB_TOKEN` or sign in with OAuth.
- **MCP servers are tried on the newest protocol first.** A server without a `protocol` setting is probed before falling back to the legacy handshake. Set `protocol: "legacy"` on a server that misbehaves.
- **The TUI `opencode` theme changed.** It now means the new theme; set `opencode-classic` for the previous look, and `experimental["new-designs"]: false` in your TUI config for the previous designs.
- **Chat links open in the browser pane.** In the desktop app, web links from the chat open beside the conversation. Modifier-click a link to open it in your system browser. A `browser` deny in your permission rules refuses every agent browser call.
- **K1rothic Go connects through K1rothic.** The connect dialogs and `opencode auth login` list one **K1rothic** option that includes Go models. **K1rothic Go** is only listed when a Go key is already saved, and saved keys keep working.
- **New desktop shortcut.** `Cmd+Shift+S` (`Ctrl+Shift+S` on Windows and Linux) now archives the open session. The composer's `Cmd+U` and `Escape`/`Ctrl+G` now follow the **Attach file** and **Stop session** shortcuts.
- **Code Mode session tool paths moved.** `tools.opencode.session_rename` and `session_move` are now `tools.opencode.session.rename` and `.move`. Direct tool names and permission actions are unchanged.
- **TUI plugins need OpenTUI 0.9.4.** `@opencode/plugin` requires `@opentui/core` and `@opentui/solid` 0.9.4 or later. Renderers passed to `registerCodeBlockRenderer` now receive an OpenTUI block (`block.text`) instead of a Markdown token; `codeBlockStyle` and `escaped` are gone.
- **SDK: plugins load in the background again.** Plugins are meant to load asynchronously, and the server never waits for them. In v2.2.7 the model, provider, `generate.*`, `voice.*` and `websearch.query` endpoints started waiting up to 5 seconds for plugins and returning 503 after that; this release removes that wait. Right after startup these endpoints answer with whatever has loaded, so a list can be empty or partial. Long-lived clients should refresh on the matching `*.updated` event, such as `model.updated`. One-shot scripts should wait on their side, for example by polling `plugin.list` until it returns plugins, or the endpoint until the entry they need appears.
- **Desktop voice needs a matching server.** The app reads each voice model's engine, which older servers don't report, so voice shows as unavailable against a server from before this release.
- **Storage write path.** Assistant parts are now saved as their own rows. `experimental.part_rows: false` restores the old path for this release.

### Core

#### Improvements

- Added automations. Agents can schedule prompts, Code Mode scripts or fixed shell commands to run once, on an interval, on a cron schedule or when a connected MCP server pushes an event. Use the `/automation` command or the `automation` tools. A shell action asks for approval once, when it's created, and records each run's exit code and output. Set `"automations": false` to turn them off.
- MCP Events shipped: K1rothic follows the MCP Events beta for push delivery, with argument checks, heartbeats and automatic reconnects. An event too large for its prompt is skipped and its automation keeps running.
- MCP servers without a `protocol` setting now negotiate the newest MCP protocol and fall back to the legacy handshake.
- Agents can generate videos with `generate_video` whenever a connected provider has a video model. The job runs in the background, survives a server restart, saves the finished videos into the workspace and wakes the agent with their paths. Set a default model with `experimental.video_generate.model`. The image tool is now called `generate_image`.
- Plugins that follow a version (`name@latest`, a version range, a Git branch or a Git `semver:` range) are checked on startup and every 24 hours, and a newer match is installed and reloaded without a restart. A range stays within its range, and if a new version fails to load, the previous one keeps running. Other plugins still only report updates.
- The Claude Agent provider has a `configDir` setting for a Claude config folder other than the default. Given a list of folders, a chat moves to the next account when one hits its usage limit. Claude Agent sessions also show up in Claude Code as coming from `opencode`.
- Removing a Sign in with ChatGPT account, with `opencode auth logout` or the remove button in the app, now also revokes it with OpenAI.
- The ChatGPT plan model lists now come from models.dev, so new models show up without an K1rothic update.
- Voice models are now listed from models.dev, adding newer OpenAI models such as `gpt-live-1.1`.
- Reading far into a large file with `read`, or reading its tail, takes far fewer reads, which is much faster on remote workspaces.
- The shell tool's result says why a command ended without an exit code, and lists its output after the smaller fields so they survive truncation.
- Code Mode scripts can define getters and setters, errors have a `stack` showing where they were thrown, and a failed import says why.
- A `timeout` set on a provider now applies to every request, including image, video, speech, transcription, embedding and compaction requests, which previously could hang forever on a stalled provider.
- Gemma 4 models on Google's Interactions API offer the `none` and `thinking` variants, and the provider's `safetySettings` are sent to Interactions.
- Added `claude-agent` as a web search provider. With Claude Agent connected, set `"websearch": { "provider": "claude-agent" }` to run `websearch` through Claude Code's WebSearch, which Claude plans include, so any model can search without a search API key.
- With `full_codemode` on, agents can call `tools.opencode.session.interrupt` to stop another session, its background jobs and its subagents.
- Stored blobs, such as generated videos, are deleted a week after they were written, so the data folder no longer grows without limit. Copies saved into your project are untouched; `GET /api/experimental/blob/:id` returns 404 for a deleted blob.
- Config now reloads only when a file that feeds it changes, not on every write under `.opencode` such as editing a skill.
- Each streamed assistant part is saved as its own row instead of rewriting the whole message on every update, so long steps with many tool calls save reliably.

#### Bug fixes

- Fixed GitHub Copilot picking up `GITHUB_TOKEN`, which git tooling and GitHub Actions often set without Copilot access. It now reads `COPILOT_GITHUB_TOKEN`.
- Fixed shell commands the scanner can't analyze, such as dynamic execution, failing outright. They now ask for permission, and a matching `shell` deny rule still blocks them.
- Fixed sessions getting stuck on provider 400 errors after a model called a tool by a dotted name such as a Code Mode path. A Code Mode tool called at the top level now runs as that tool, with a note telling the model to use `execute`.
- Fixed a forced tool choice for a namespaced tool naming a tool the request never declared on every provider except native OpenAI Responses.
- Fixed the shell tool's description not saying which OS and shell commands run in when `full_codemode` is on.
- Fixed a revoked or expired ChatGPT sign-in failing every prompt with "Request failed: 400". It now asks you to connect again.
- Fixed `edit` and `patch` replacing every non-UTF-8 character (Latin-1, cp1252, GBK…) with `�` across the whole file. They now refuse to rewrite such files.
- Fixed the review pane showing every line as changed in repositories with `core.autocrlf=true`, and symlinks as modified with `core.symlinks=false`.
- Fixed file permission rules not matching other capitalizations of the same path on macOS. Thanks @knp-sap.
- Fixed the model picker staying empty while a slow project was still loading.
- Fixed Claude Agent processes staying alive after their session was deleted. Thanks @WTLAIB.
- Fixed Claude Agent models becoming unavailable after Claude Code renamed them, and Claude Agent now waits up to 60 seconds for its process to start.
- Fixed shell commands failing with "failed to open output file" after K1rothic's shell output directory was removed.
- Fixed concurrent shell commands failing on Windows with PowerShell 7 from the Microsoft Store, and stopping one such command killing the others.
- Fixed `opencode service set password` writing the password to the CLI log.
- Fixed `opencode run` hanging when a FIFO is passed as an attachment; it's now rejected right away. Thanks @yang0228.
- Fixed `opencode <name>` crashing with a stack trace when `<name>` is neither a command nor a directory. It now prints help and the error.
- Fixed the background service becoming unresponsive at startup with a large database write-ahead log on a slow disk.
- Fixed a client that opens a session during a running tool call not seeing that tool's progress, such as a running subagent's session.
- Fixed Markdown commands dropping a separate `variant` next to `model`, and agents being skipped when frontmatter repair turned inline lists or objects into strings.
- Fixed Google Interactions responses stopping early when Google splits a response across requests.
- Fixed GPT models over OpenAI's WebSocket transport resending the whole conversation after a freeform tool call such as `execute` or `patch`.
- Fixed `gpt-6.2-astra` and later Astra models getting a 500k context window with ChatGPT sign-in; they stay at 272k.
- OpenAI `cyber_policy` and Gemini "terms of use" refusals are now reported as content policy errors. Thanks @lu-zero.
- Fixed MiniMax text-to-video requests without an aspect ratio being rejected; they now default to `16:9`.
- Fixed several Code Mode built-ins to match Bun: `localeCompare` and `Date` `toLocale*` honor their locale and options, `toBase64`/`fromBase64` honor their options, `Buffer` `map`, `filter`, `slice` and `subarray` return a Buffer, and `Uint8Array.BYTES_PER_ELEMENT` is defined.
- Fixed large file views not refreshing when only the end of the file changed.
- Fixed the install script failing with a disk-space error when `curl` is installed through Snap.

### TUI

#### Improvements

- The new TUI designs are on by default, and the theme named `opencode` is the new theme. The previous default is available as `opencode-classic`, and `opencode2` keeps working as an alias of `opencode`. To go back to the previous designs, turn off **New designs** in the Experiments dialog.
- `/login` and `/auth` open the same dialog as `/connect`, which now lists a single **K1rothic** entry that includes K1rothic Go models.
- Pressing `↓` opens the picker on the first tab with something running, the same tab that clicking the footer opens.
- Text prompt dialogs such as rename session, `/btw`, worktree names and connect forms end with a **Submit** button, and prompt and export dialogs have tighter spacing.
- The `opencode` theme's light mode uses lighter grays for the prompt box, selected tabs and hovered rows.

#### Bug fixes

- Fixed connect forms built from integration fields, such as the Azure resource name, showing an empty row between the title and the input.
- Fixed list dialogs ending with two blank rows, and the **Manage workspaces** footer not staying at the bottom.
- Fixed long dialog lists replacing their last visible row with a stray `…`.
- Fixed the selection bar of a delete-confirmation row staying blue instead of red.
- Fixed file, agent and skill mentions landing on the wrong text when you restore a prompt sent from the desktop or web app that contains tabs or wide characters.

### Desktop

#### Improvements

- The browser pane keeps you signed in. Links from the chat open beside the conversation in one saved profile, you can import sign-ins and browsing history from Chrome, Edge, Firefox, Safari and other browsers, and you can install store extensions after reviewing what they can access. The pane gains a right-click menu, find in page, page dialogs, permission prompts, pop-up blocking and readable error pages, and the address bar completes from your history. The agent can read and drive the same signed-in tabs.
- New tabs that a page opens in the browser pane appear beside the tab they came from, and middle-clicking a link opens it in a new tab.
- Comments in the browser pane, file viewer and review diff can be sent to the session right away with `Mod+Enter`. Depending on your follow-up setting, they send, steer or queue.
- Added **Wrap code blocks** under Settings › General › Timeline, plus a **Wrap lines** button on timeline code blocks with lines too long to fit.
- Added **Keep side panel open across sessions** in Settings › General.
- Added an **Archive session** command, bound to `Cmd+Shift+S` (`Ctrl+Shift+S` on Windows and Linux).
- The Home session menu has **Open** and **Open in background**, and Home shows the provider connect hint when nothing is connected.
- The Inbox layout's sidebar has a **Drafts** group for unsent new-session drafts.
- Conversation search (`Cmd+F` / `Ctrl+F`) has previous and next match buttons.
- The connect dialog lists one **K1rothic** option that includes K1rothic Go models, Settings › Providers follows the same rule, and the free model picker has a tighter layout.
- When you reach your ChatGPT Business workspace's usage limit, a dialog explains it and offers **Copy request for admin**.
- Voice uses the newest GPT-Live model the server lists.
- Shortcuts go through the same keymap engine as the TUI, and the new **Stop session** command can be changed in Settings › Shortcuts.
- Shortcuts can be key chords, such as `Mod+K Mod+C` or `G I`. In Settings › Shortcuts, click **+** on a shortcut you just recorded to add another key, up to 4. While a chord is pending, a panel lists the keys that continue it.
- The activity pill keeps a subagent listed while work it started is still running.
- The goal pill has a new design with the labels Following goal, Goal paused and Goal reached.
- Keyboard focus shows as one consistent ring across the app, no longer appears after a mouse click, and moves to the next item when the focused one is removed. The timeline and the composer no longer draw a ring around their whole frame.
- Only the latest response shows its Copy button all the time; older ones show it on hover or focus.
- Added experimental tab groups for side tabs under Settings › Experimental.
- On Windows, the taskbar button shows session status as a progress bar, a count badge for sessions that need you, and flashes when a permission or question is waiting. Notifications say what is being asked and disappear once you answer.
- On Windows, the jump list has **New Session** and **New Window**, you can drag files from the file tree into other apps, and **Open in** includes Windows Terminal and lists only installed apps.
- The web app can be built to run under a path prefix, for example behind a reverse proxy, with `bun --cwd packages/app build --base=/opencode/`.
- The background activity menu stays smooth with many subagents, and the model picker stays responsive with catalogs of thousands of models.

#### Bug fixes

- Fixed `opencode://open-project` and `opencode://new-session` links doing nothing.
- Fixed file links like `~/Downloads/clip.mp4` showing "File not found". `~` now opens in the server's home folder.
- Fixed an open session's side panel tabs disappearing after you had used many other sessions.
- Fixed the app freezing when opening a session on a remote server with **Share sign-ins with remote servers** on.
- Fixed the app freezing for several seconds when you open a group of long Code Mode scripts. An Execute row now lists its latest 10 calls, with **+N more** for the earlier ones.
- Fixed the browser pane showing "The browser couldn't open" in a project whose server had only just started.
- Fixed **Clear browsing data** clearing everything on the first click; it now asks first.
- Fixed browser tabs showing a generic globe instead of the site's icon, saved tabs appearing late after the app reopens, and the page going blank while a panel is resized on Windows.
- Fixed sites in the browser pane replacing the app's badge on the taskbar or Dock.
- Fixed the mouse Back and Forward buttons doing nothing.
- Fixed a subagent's pending permission request not reappearing after a reload or reconnect.
- Fixed background jobs that changed while the job list was loading showing the wrong state, and rows in the activity menu jumping around.
- Fixed the session view crashing when a timeline row disappeared mid-update.
- Fixed earlier replies being folded into the "Used N tools" group when a session was woken without a new message.
- Fixed the Context tab showing the latest instruction update as the "System Prompt".
- Fixed the session header briefly showing the wrong worktree while a new session starts.
- Fixed Grep, Glob and List rows showing the parent of the folder they searched, and Windows paths not showing relative to the project.
- Fixed server event streams going stale after Windows wakes from sleep, and windows reopening in the wrong place after being snapped or minimized.
- Fixed the Windows caption buttons being hard to see with a contrast theme.
- Fixed **Open in PowerShell** on Windows opening Windows PowerShell instead of PowerShell 7 when it's installed.
- Fixed builds packaged without `app-update.yml`, such as AUR packages, showing update-check errors. Settings now shows **Updates unavailable**.
- Fixed the message menu's "Today" and "Yesterday" labels, and Home's date headers staying invisible while scrolling.
- Fixed clipped or misleading focus rings, the side panel's add button being skipped by `Tab`, and the **Compacted** label only partly highlighting on hover.
- Fixed the Hex voice tip showing on phones and tablets, and a fringe on project icon corners.

### SDK

#### Improvements

- Added `experimental.job.cancel` to cancel a running background job, and an `experimental.job.updated` event when a job starts, moves to the background or ends. `@opencode/client/solid`'s `createData` has a `job` slice.
- The video endpoints (`experimental.generate.video.create` and `.get`) no longer need a flag. Video jobs survive a server restart, can return more than one video, and stay readable for 24 hours after they finish.
- The automation endpoints work without a flag, and an automation can run a shell command as its action.

### Extensions

#### Improvements

- A plugin tool can set `options.codemode` to an object (`{ pinned?, description?, input?, output? }`) to give its Code Mode form its own description and schemas. Top-level `options.pinned` still works but is deprecated.
- The `execute.before` and `execute.after` tool hooks receive `info`, the tool's definition, and `codemode`, which is true when a Code Mode script made the call.
- An integration's OAuth method can define `revoke` to sign a credential out remotely before it's removed.
- TUI plugins can read a session's running background jobs with `api.data.job.list(sessionID)` (experimental).
- `experimental.idle` background entries can have the kind `video`.
- GUI plugins can declare their own SVG icons with `Plugin.define({ icons })` and use them through `ctx.icons`. The built-in `outline-pair` and `outline-steer` icons were removed.
- The GUI composer API adds `composer.send(commentID)` and `composer.delivery()`, and the `Browser` contract adds `experimental.open` and `experimental.close`.
- GUI `System.open` only launches HTTP, HTTPS and mail URLs, and `Browser.open` refuses `file://` URLs outside the built-in preview.

## v2.3.2 — 2026-11-18

### Highlights

- **GPT-6.2 Prompt Caching**: GPT-6.2 models don't cache a system prompt sent in the Responses `instructions` field, so every step re-billed it as uncached input. K1rothic now sends it as a leading developer message on every Responses route, including OpenAI (API key and ChatGPT sign-in), GitHub Copilot, Zen, Azure and OpenRouter, so it is cached from the second step on.

### Core

#### Bug fixes

- Fixed GPT-6.2 models re-billing the system prompt as uncached input on every step. On GitHub Copilot `gpt-6.2-sol`, uncached input per step dropped from about 14,000 tokens to 3. Compaction through `/responses/compact` now reads the same cached prefix.
- `webfetch` structured output no longer repeats the `url` and `format` it was called with.

## v2.3.1 — 2026-11-17

### Highlights

- **Timed-Out Shell Commands Keep Running**: A shell command still running when its timeout expires now moves to the background instead of being killed, so long builds and test runs finish and report back. A foreground `timeout: 0` now means the default 120 seconds.
- **Compaction Without the Wait**: As a session nears automatic compaction, the summary is now written in the background, so your next prompt doesn't pause for it. Set `compaction.background: false` to turn it off; a background summary that ends up unused still costs tokens.
- **GPT 6.2 with ChatGPT Sign-In**: GPT 6.2 Sol and GPT 6.2 Astra, plus their fast variants, now show up in the model picker when you sign in with ChatGPT.
- **Update Plugins from Settings**: Open **Settings › Extensions**, click **Check for updates**, then **Update** on any plugin with a new version.
- **Comment on Selected Code**: Selecting code in diff and file viewers now just selects it, so you can copy it, and an **Add comment** toolbar appears beside the selection.

### Core

#### Improvements

- Shell commands still running when their timeout expires now move to the background instead of being killed, in every build. The `shell_timeout_background` flag is gone; configs that still set it keep loading. A foreground `timeout: 0` now uses the default 120 second timeout instead of waiting until the command exits.
- Background compaction is now on by default: as a session nears automatic compaction, the summary is written in the background so the next prompt doesn't wait for it. Turn it off with `compaction.background: false`; a background summary that is never used still costs tokens. The `experimental.background_compaction` setting is removed.
- K1rothic again reads `CLAUDE.md` in any directory that has no `AGENTS.md`, and falls back to `~/.claude/CLAUDE.md` when the global `AGENTS.md` is missing. This also applies to instructions found when the agent reads nested files. Set `OPENCODE_DISABLE_CLAUDE_CODE` or `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT` to skip every `CLAUDE.md`.
- Added GPT 6.2 Sol and GPT 6.2 Astra, plus their fast variants, to the ChatGPT model list.
- `websearch` now returns a flat list of results, each with its `url`, `title`, `content` and `published` date.
- Code Mode and plugins get a simpler structured result from `read`: `text` (with `offset`, `lineCount` and `next`), `directory` (entry names) or `media` (a URI instead of base64). What the model sees is unchanged.
- Code Mode programs can use Node's `Buffer` for encoding and decoding bytes.
- In Code Mode, `search("issues")` now works as shorthand for `search({ query: "issues" })`.
- Code Mode tool summaries in the catalog can now be up to 500 characters instead of 120, so the model sees more of each tool's description.
- The `glob` and `grep` tools now report a malformed filename glob (for example `[`) as an error that names the parameter to fix, instead of returning no results.
- Server requests that crash now return a 500 with a readable JSON `UnknownError` body instead of an empty one. Storage problems name the cause (for example "Storage is full" or "Storage is read-only"); other crashes include a `ref` you can find in the server log.
- The shell tool description now tells the model that its session ID is in the `OPENCODE_SESSION_ID` environment variable.
- Experimental schedules are now automations, behind the `automations` flag (the old `schedules` flag still works). An automation runs on a time, an interval, a cron or a pushed MCP event, and either sends a prompt (to the creating session, another session or a new subagent) or runs a Code Mode program that decides whether to send one. Use `/automation` or the `automation_*` tools. Active or paused plain prompt schedules carry over; schedules with a condition or run limit, and finished ones, are dropped.

#### Bug fixes

- Fixed finished shell commands leaving zombie processes under `opencode-pty`. The process daemon now cleans each command up when it exits. Background processes started by a successful command (`cmd &`) keep running, and a failed command's leftovers are stopped.
- Fixed ChatGPT and OpenAI subscription logins losing their sharing-limit safeguards and context caps when a token refresh failed.
- Fixed Claude Agent models falling back to a 200K context window when Claude Code adds or renames a model. Thanks @Tarquinen.
- Fixed requests being rejected after switching models mid-session on OpenAI-compatible providers. Models that declare a different reasoning field (such as `reasoning_content`) no longer receive `reasoning_details` from earlier turns.
- Rejecting a permission request now rejects only the other pending requests from the same step, not every pending request in the session.
- Fixed a finished subagent being reported to its parent as still running when its answer quoted the "Background work still running" heading.
- Fixed ACP clients missing turns that a background shell woke after the original turn ended.
- Reading a small text file now applies the default line and byte limits, so a short file with very many lines is paged instead of returned whole.
- Paged reads that select a single blank line now return that line instead of an empty result.
- `read` now rejects `limit: 0` with "Limit must be a positive integer".
- Text files that start with `BM` are no longer mistaken for BMP images, and only real `GIF87a`/`GIF89a` headers count as GIFs, so these files read as text again.
- Fixed shell output pages, grep previews, generated titles, read lines and shell output tails splitting emoji and other multi-byte characters, which showed up as `�`.
- Shell commands using unknown ANSI-C escapes such as `$'\q'` are now read the same way Bash and Zsh read them, so permission rules can match them.
- Session title search is now case-insensitive for non-ASCII letters, such as Cyrillic and accented text.
- Fixed `grep` results being dropped when a matching line or path is not valid UTF-8. Thanks @Tarquinen.
- The `@` file picker now finds files in hidden folders such as `.github/` and dotfiles such as `.env.example` when file search uses ripgrep (the default on Windows and outside git repos). `.git` and gitignored files stay excluded. Thanks @Tarquinen.
- An unreachable well-known integration source is now skipped instead of dropping every well-known source. Thanks @Tarquinen.
- A corrupt cached project ID is now ignored instead of being used. Thanks @Tarquinen.
- Plugin tool renames from `tool.execute.before` now apply to calls inside Code Mode programs, and a renamed call returns the new tool's structured result.
- In Code Mode, calling a tool that doesn't exist now returns a rejected promise, so `.catch` and `Promise.allSettled` can handle it instead of the whole script failing.
- A Code Mode program that only logs no longer shows a stray `null` line before its logs.

### TUI

#### Improvements

- Permission prompts from a subagent, and from that subagent's own subagents, now appear while you view the subagent's session. Prompts also show in front of an open composer.
- The export dialog under the new designs can save to the system temp directory as well as the project folder. Thanks @Tarquinen.
- Removed time to first token (ttft) from the assistant message footer. Tokens per second still shows when `session.tps` is on.

#### Bug fixes

- When another TUI sharing your tabs closes the session you're viewing, closing it here now moves to the neighbouring tab.
- Fixed broken characters at the edges of the shell output viewer and the inline shell display when output is long.

### Desktop

#### Improvements

- You can check for and install plugin package updates from **Settings › Extensions**. Use **Check for updates** to look for new versions, then click **Update** on any plugin that has one.
- Selecting code in diff and file viewers now just selects text, so you can copy it. An **Add comment** toolbar appears next to the selection to comment on those lines; line numbers and the gutter `+` still start a comment directly.
- Cmd+F (Ctrl+F) now finds text in Markdown, Mermaid, CSV and HTML previews in the side panel, using the same find bar as the code view.
- Disconnecting a provider or removing an account in **Settings → Providers** now asks for confirmation first. Disconnecting K1rothic Console says how many providers will stop working.
- The model picker's variant flyout now follows the keyboard: it opens beside the highlighted row, `→` enters it to pick a variant or toggle Favorite, and `←` or `Escape` goes back. A model's Console budget and reset time now show in the flyout.
- When **New worktree** is selected for a new session, the composer shows the base branch (`from dev ▾`). Click it to pick another base; the choice applies immediately, and **Use main checkout** switches back.
- Redesigned the folder picker for remote servers, with a path bar, up to three recent-project pills plus a **More projects** menu, and a search box that shows the selected folder.
- ` ```latex ` and ` ```math ` code fences now render as display math once complete.
- The new icon set is now the default, and the **New icons** experiment has been removed.
- The copy button under assistant messages is now always visible. Message metadata still appears on hover.
- Text files opened in side-panel tabs now have the same copy and download actions as other files.
- **Manage models** now shows every provider as a card with a `⋯` menu, whether or not you're signed in to K1rothic Console.
- The connect provider dialog has a cleaner layout for every sign-in step: breadcrumbs, method icons, full-width device codes, and a "Signing in from another device?" row for pasting a redirect URL.
- **Collapse long messages** is no longer experimental. It is now a setting under **Timeline** preferences.
- Settings now opens on your client preferences, which are listed first, pairing is grouped with Servers, and there's a **Help & feedback** link.
- Automatic compactions now always show as a single quiet divider; manual and failed compactions still show the full record.
- Pairing QR codes can carry a server name, which becomes the paired server's default name.
- Image attachment thumbnails are larger, with a 3:2 crop, and a failed image no longer moves the message below it when retried.
- The Hex voice tip no longer appears when Hex is already installed, its copy now says what Hex is, and tips wait an hour after first launch before the first one shows.
- Added missing translations for every non-English language, about 920 strings each.

#### Bug fixes

- Fixed the desktop app failing to start when `drafts.sqlite` was a symlink to or copy of the CLI's `opencode.db`. The desktop now moves that file aside and creates its own, leaving the CLI database untouched.
- Switching session tabs with a keyboard shortcut now focuses the composer.
- Long prompts now stay folded while a new session is being created.
- On macOS, the browser pane stays live while you resize panels instead of showing a still image.
- Submenus now open one at a time and swap without blinking, and stay open while you move the pointer across other items to reach them.
- Pressing a button now dismisses its tooltip until you hover it again, and copy buttons show "Copied" for two seconds, including in the `/btw` panel.
- Dialogs now use consistent sizes, corner radius and row styles across the command palette, session search, model picker, location picker and other lists.
- Sessions on K1rothic Go no longer show a $0.00 cost.
- **Use main checkout** now stays on one line in the branch picker, and wrapped question descriptions have better spacing.
- Restyled the **Timeline detail** slider and visibility buttons in settings so they read as clickable.
- Polished small details: animated counts no longer look faded at rest, the sidebar resize pill is hidden, the sidebar peek insets match, subagent breadcrumbs show a hover background, and screen readers name the redirect URL field after its label only.

### SDK

#### Improvements

- Unhandled server errors now return a JSON `UnknownError` body (`message` and `ref`) with status 500 instead of an empty body.
- Experimental automation endpoints replace the schedule endpoints: `/api/experimental/automation` and `client.experimental.automation.*` (`create`, `list`, `get`, `pause`, `resume`, `delete`). `/api/experimental/schedule` and `client.experimental.schedule.*` are removed.
- Config adds `compaction.background`; `experimental.background_compaction` and the `shell_timeout_background` flag are removed.

#### Bug fixes

- Apps embedding the SDK with an in-memory database no longer import the user's legacy `auth.json` credentials. Only a database file opened by path imports them.

### Extensions

#### Improvements

- Each tool call inside a Code Mode program now has its own call ID in plugin hooks and traces. Its permission requests still show on the `execute` call's row.
- Plugin `SessionIdleBackground` items can now be `{ kind: "codemode", sessionID, jobID }`, and GUI plugin `BridgeLayout` accepts an optional `clip` rectangle.

#### Bug fixes

- The browser extension's URL bar action buttons are now spaced 6px apart.

## v2.3.0 — 2026-11-13

### Highlights

- **Background Subagents by Default**: Subagents now return immediately, continue in the background, and report back whenever they become idle. You can keep working in the parent session while multiple subagents run concurrently.
- **Quieter Transcripts by Default**: The TUI now summarizes each run of tool calls and thoughts into one collapsible activity row, so the answer is easier to follow. To see every step again, set **Verbosity** to `medium` or `high` in settings, or set `session.verbosity` in your TUI config; an existing setting is kept.
- **Jump to an Earlier Prompt**: In the desktop app, open **Jump to message** from the command palette or press `Cmd+Alt+G` (`Ctrl+Alt+G` on Windows and Linux) to search prompts across the current session and jump directly to one.

### Core

#### Improvements

- Subagents now always run in the background, return their session ID immediately, and report results to their parent whenever they become idle.
- Added experimental support for MCP events, behind the `mcp_events` flag.
- Shell commands now survive server handoffs and keep their output when interrupted.
- Added experimental support for moving a shell command to the background when its timeout expires, behind the `shell_timeout_background` flag. With the flag on, an explicit timeout on a background command stops it.
- Local Windows shell commands now run through the process daemon.
- Added support for freeform tool input on compatible models.
- Added LM Studio decision-model support.
- Agents are now told when their session is a fork. Thanks @hasta84.
- Tool output truncation now keeps the beginning of the output and preserves a usable preview if the full output cannot be saved.
- Tail reads no longer load the entire file into memory.
- Providers can present a client certificate for gateways that require mutual TLS. Set `settings.tls` with `cert`, `key` and an optional `passphrase` on the provider; values accept `{file:}` and `{env:}` like `apiKey`.
- When a subagent goes idle while its own background work is still running, its report to the parent now says it is still running, so the parent waits for the final report instead of treating the partial answer as done.
- Code Mode gets simpler structured results from file and skill tools: `write` and `edit` return their confirmation as a string, `patch` returns an empty result, and `skill` returns the skill's directory and content.

#### Bug fixes

- Fixed case-only file renames in patches on case-insensitive filesystems.
- Fixed stale thinking being retained after Claude Agent prompts or tools change.
- Fixed directly driven child sessions not resuming after a restart.
- Fixed plugin replacement stopping when cleanup of an earlier plugin fails.
- Fixed MCP OAuth refreshes and localhost redirects when a server rewrites `127.0.0.1`.
- Fixed saved API keys being omitted from local-model discovery.
- Local model discovery (Ollama, LM Studio, vLLM) waits up to 15 seconds per request instead of 1, so remote or tunnelled endpoints list their models, and a slow endpoint no longer delays other endpoints or config reloads.
- In Code Mode, calling a namespace as if it were a tool now suggests up to three real tools under it.
- Fixed retryable provider streams losing completed work when interrupted.
- Fixed GitHub Copilot requests using the wrong endpoint before models finish loading.
- Fixed exhausted request rate limits being treated as terminal. Thanks @Kyle-j-bush.
- Fixed LM Studio models with a null context length and accepted decision-type models. Thanks @tomzhu1024.

### TUI

#### Improvements

- Transcript verbosity now defaults to `low`, which summarizes each run of tools and thoughts into one activity row. A `session.verbosity` you already set is kept.
- Session IDs found in messages can now be opened directly.
- Activity tabs are clickable and open the correct view.
- Shell mode has its own prompt color under the new designs.

#### Bug fixes

- Restored pasted text when undo brings back its placeholder.
- Restored the live draft after browsing prompt history.
- Fixed copying a paste from within the prompt selection.
- Preserved the Mini composer caret when closing the command palette.
- Prevented image bytes from being retained in transcript storage when image previews are disabled.
- Fixed paste-chip contrast across light and dark themes.
- Fixed plugin-provided themes updating live.
- Session lists now open at the top rather than at the current session.
- Mini scrollback now shows the subagent card instead of obsolete launch instructions.

### Desktop

#### Improvements

- Added **Jump to message** to the command palette with `Cmd+Alt+G` / `Ctrl+Alt+G`, including prompts not yet loaded in the timeline. Thanks @usrnk1.
- Added the experimental **Recent** sessions sidebar, with cross-server recency, local pins, reordering, and standard session-row actions.
- Recent sessions are limited to the last seven days and 30 rows, and can be hidden or muted.
- Added an experimental customizable sessions sidebar.
- Mermaid diagrams can now be maximized for zooming and panning.
- Added `Alt+Enter` to place a follow-up first in the queue and `Mod+Enter` to steer the next queued prompt.
- Holding the modifier key now shows tab shortcut numbers.
- Each server’s terminal shell can be selected from its menu.
- Added a free-limit panel in place of the composer when applicable.
- Session IDs are easier to find and copy.

#### Bug fixes

- Recent sessions now keep stable recency ordering through list reloads, renames, and completed runs.
- Fixed browser panes not retrying after server plugins finish loading.
- Fixed mention suggestions being recreated while typing.
- Fixed SSH prompts failing to advance or close after connection.
- Fixed pasted provider-auth redirect URLs being rejected.
- Restored message footers in the New timeline.
- Fixed links whose labels contain inline code.
- Fixed the desktop main process freezing while probing the login-shell environment.
- Fixed the drag region after changing layout direction.
- Fixed vertical-tab previews snapping to the wrong tab.
- Fixed the file-tree sidebar opening animation.
- Fixed pairing QR-code contrast in light themes. Thanks @ssskay.
- Fixed activity-tab navigation and click handling. Thanks @OpeOginni.

### SDK

#### Improvements

- Event subscriptions can now receive `experimental.mcp.event` events from MCP event subscriptions.
- Model capability schemas now advertise supported freeform tool-input formats.
- Session throughput is now measured from the first streamed token.
- Session creation documentation now clarifies the `parentID` field.

### Extensions

#### Improvements

- Promise-based tools can cooperatively stop through `ToolContext.signal`.
- Added the experimental `session.fork` hook.
- Promise plugin cleanup failures no longer prevent subsequent plugin replacements.
- `@opencode/plugin/effect` now exports `Tool`, so an `execute.before` hook can reject a call with `Tool.Error` without importing `@opencode/schema/tool`.

## v2.2.7 — 2026-11-10

### Highlights

- **GitHub Copilot Auto**: Pick **Auto** in the model picker when your Copilot account has an Auto pool, and Copilot's router chooses the model for each session at the Auto discount. If routing fails, K1rothic falls back to the account's default chat model.
- **Side Panel Tab Shortcuts**: Right-click a side panel tab and choose **Close tabs to the right**. `⌘W` now closes side panel tabs wherever focus is, `⌥⌘W` or `Ctrl+Alt+W` always closes the session tab, and `⌘⇧T` reopens the last closed tab of either kind where it was.
- **Mark Sessions Read or Unread**: Open the menu on a tab, Home row, project row or inbox card and choose **Mark as unread** to keep its dot until you next visit.

### Breaking changes

#### `@opencode/ai`: `ImageResponse.image` is removed

This affects code that imports `@opencode/ai` directly. Read `response.images[0]` instead of `response.image`.

#### SDK: fewer endpoints wait for plugins to load

On a Location that is still loading plugins, `agent.list` returns the agents loaded so far, and `integration.list`, `usage.limits`, `vcs.init`, `rpc.call` and `artifact.*` no longer wait up to 5 seconds. Entries and actions that a plugin provides appear when it finishes loading, so refresh on the matching `*.updated` event. Model, provider, `generate.*`, `voice.*` and `websearch.query` endpoints still wait.

### Core

#### Improvements

- **MCP Logins Stay Signed In**: Remote MCP servers that rotate refresh tokens no longer sign you out when several clients refresh at once or the token endpoint fails for a moment.
- `read` accepts a negative `offset` to read from the end of a file, such as `-50` for the last 50 lines. An offset past the end returns the last lines and the file's line count instead of failing.
- When `read` can't find a file, it suggests close names: different capitalization, another extension, a small typo, or the matching path inside the project.
- Shell results end with `Exit code: N`. Commands killed by a signal show the signal name, and timeouts say how long they waited and suggest a larger timeout.
- Prompt cache warming times its pings from the model's `cache.ttl` by default (`interval: "auto"`), or every 4 minutes without a TTL. Models whose cache outlasts the warming `duration` are no longer pinged.
- When MCP servers connect, disconnect or change tools, Code Mode sends the model a short list of what changed instead of the whole tool catalog.

#### Bug fixes

- GitHub Copilot session costs use the amount Copilot charged instead of the catalog estimate, and content-filter errors name the filter that blocked the response.
- GitHub Copilot picks up a new API endpoint after a plan change on its next model refresh, so you no longer have to sign in again.
- Remote MCP servers that rotate refresh tokens no longer log you out when the TUI, desktop app, background service or several projects refresh the same login at once.
- A temporary failure while refreshing an MCP OAuth token keeps your login for the next try instead of marking the server `needs_auth`.
- MCP tool calls no longer fail when the server's result doesn't match the tool's own output schema, so completed actions aren't reported as failed.
- MCP prompts stay available when refreshing a server's prompt list fails.
- With `background_compaction` on, a background summary no longer stops a running Claude Agent session mid tool call.
- After `opencode auth logout` on a `.well-known` integration, its remote providers and policies stop applying until you log back in.
- K1rothic Console workspace policies still apply when Console's instructions or skills fail to load.
- Cloudflare AI Gateway providers set up with only `gatewayApiKey` now send that key.
- A v1 model override that sets only some capabilities no longer resets the others, so catalog capabilities like PDF input are kept.
- A v1 provider config that sets both `api` and `options.baseURL` keeps `options.baseURL`.
- Legacy model references with an inline variant, such as `"openai/gpt-5#high"`, keep the variant.
- A fresh install imports saved provider credentials from the legacy `auth.json`, and skips an invalid one with a warning instead of stopping setup.
- Cache warming stops for a session when a ping rebuilds the cache instead of reading it, counts its interval from when a request was sent, and no longer pings during compaction or after the session is deleted.
- Tokens and cost from `session.generate` requests, including cache warming pings, count toward the session's totals.
- Under zsh, a glob that matches nothing, like `rm *.tmp`, is passed through as bash does instead of stopping the command.
- Truncated shell output that starts mid-line drops the partial first line, so the "showing lines X–Y" notice is exact.
- On Windows, multi-line commands no longer lose everything after the first line with PowerShell 7 from the Microsoft Store.
- `read` no longer cuts an emoji in half when it shortens a long line.
- Generated session titles no longer include the model's commentary. Thanks [@shanebishop1](https://github.com/shanebishop1).
- Markdown agents whose `description` starts with a bracketed tag, like `[Beta] Reviews code`, now load.
- Markdown agent and command files that fail to load log a warning with the file path and frontmatter error.
- Markdown agent discovery skips `node_modules`.
- Failed plugin installs from git show git's own error instead of "An unknown git error occurred".

### TUI

#### Improvements

- The update and confirm dialogs have buttons you can move between with `←`/`→` and `Tab`/`Shift+Tab`.
- The model picker no longer has a **Usage** action; use `/usage` instead.

#### Bug fixes

- Session exports are saved in the current working directory instead of the system temp folder.
- Typing a child session's exact ID in the open-session menu lists that session.
- The TUI follows the terminal's current light or dark mode instead of a cached palette.

### Desktop

#### Improvements

- Right-click a side panel tab to **Close tabs to the right**. `⌘W` closes side panel tabs wherever focus is, the new **Close session tab** command (`⌥⌘W` or `Ctrl+Alt+W`) always closes the session tab, and `⌘⇧T` reopens the last closed side panel or session tab where it was.
- Added **Mark as read** and **Mark as unread** to the menus for tabs, Home rows, project rows and inbox cards, and **Rename** to inbox cards.
- The answer you pick in the question dock shows as a raised card.
- Inline rename and custom-answer fields no longer show a focus border.

#### Bug fixes

- On Windows and Linux, `Ctrl+Shift+R` toggles the review panel again instead of reloading the window.
- Closing the last side panel tab slides the panel shut.
- Selects, menus, tooltips and toasts opened from a dialog are reachable by screen readers.
- An error appears when a path can't be opened in its default app.
- Cut, Copy, Paste and Select All in the right-click menu follow the app language.
- Ukrainian tool titles use nouns.
- Scrolling titlebar search results no longer jumps back when late results arrive, the inbox no longer announces already-running sessions as working on load, and the quote toolbar comes back after `Escape`.

### SDK

#### Improvements

- `session.generate` returns `tokens` and `cost` along with `text`.
- `credential.updated` includes the `integrationID` and `credentialID` of the login that changed.
- Predicate questions in `client.experimental.generate.decisions` accept optional `criteria: { true?, false? }`.

### Extensions

#### Improvements

- ACP clients can redirect a running turn with the `_session/steering` extension, advertised as `_meta.steering.supported` in `initialize`. Thanks [@smagnuso](https://github.com/smagnuso).

## v2.2.6 — 2026-11-06

### Highlights

- **Shared MCP Connections**: Turn on pooling for an MCP server to share one connection across projects with the same setup, so you run fewer processes and start faster.
- **GUI Plugin Themes and New Slots**: GUI plugins can now add color themes, render or add actions to code blocks, and use native settings and menu components.
- **Mobile Composer Dock**: On phones and tablets, composer actions now sit in a touch dock above the keyboard with larger buttons.
- **Scripted Runs in Worktrees**: Run `opencode run -w` to start the session in a new git worktree, or `--worktree=<name>` to name it.
- **Automatically Archived Runs**: Add `--archived` to `opencode run` to keep scripted and CI sessions out of your inbox and session lists.

### Core

#### Improvements

- Added opt-in MCP connection sharing through `pool: true`.
- Added `opencode run --archived`, which creates the session already archived so scripted and CI runs stay out of the inbox, home, and session lists. Archived sessions are also hidden from the TUI session list and skipped by `--continue`.
- Added `opencode run --worktree` (`-w`), which starts the session in a new git worktree. Use `--worktree=<name>` to choose the worktree name. It cannot be combined with `--continue` or `--session`.
- Added provider- and model-specific session warming settings, including an `interval: "auto"` mode based on cache TTL.
- Added the `websearch.use` policy action and switches for enabling all feature flags with `OPENCODE_FLAGS=all` or `experimental.all_flags`.
- Added an experimental bytecode VM for Code Mode. It is off by default; turn it on with `experimental.codemode_vm: true` or `OPENCODE_FLAGS=codemode_vm`.
- Added support for Microsoft Store installations of PowerShell 7 on Windows.
- Added Azure Messages support for Foundry Claude models.

#### Bug fixes

- `opencode run` now waits for the background shell commands, subagents, and image jobs that its prompt started, then lets the model respond to their results before it exits. While it waits, it prints `waiting for N background job(s)` (a `background_wait` event with `--format json`). There is no time limit: a job that never exits, such as a dev server or file watcher, keeps the run open until you press Ctrl+C or send SIGTERM, so set a timeout on CI jobs.
- Reworked noninteractive `opencode run` execution so arguments, cancellation, compiled WebSocket upgrades, and service shutdown complete reliably. SIGTERM now cancels the session and its background jobs and exits with code 143.
- Serve file reads and media from the server API as sandboxed downloads, and refuse cross-site browser navigations and requests from disallowed origins to `/api/*`, so a file in your project cannot run scripts on the server's origin.
- Webfetch and Code Mode `fetch` now reject URLs that contain credentials and ignore the `#fragment` when matching permission rules, and Code Mode `fetch` checks every redirect against your webfetch rules.
- Ask for `external_directory` permission before `session_move` leaves the current project.
- Wait up to 2 seconds for MCP servers that are still connecting before a model call, so tools from servers that connect quickly reach the first prompt and `opencode run`. Also expand `~` in local MCP working directories, handle legacy stdio servers, and send `logo_uri` during dynamic registration.
- Time out K1rothic Console config requests after 5 seconds, so startup no longer hangs when the Console accepts the connection but never answers.
- Retry provider requests while their host is unreachable and recover prematurely ended Cohere streams.
- Keep legacy custom providers whose models set only part of `limit`, such as only `limit.context`, instead of dropping the whole provider without an error. Thanks @Tarquinen.
- `opencode acp` now removes a session that a client creates with `session/new` and closes without prompting, so IDE integrations no longer leave empty sessions behind.
- Prevent repeated zsh `q` flags from freezing shell permission scanning. Thanks @yangguan-xue.
- Allow npm upgrade install scripts again. Thanks @renatomoselli.

### TUI

#### Improvements

- Added **Scroll on send** in Settings. Choose **Keep** (`session.submit_scroll: "keep"`) to retain your reading position after submitting a prompt.

#### Bug fixes

- Allow Ctrl+Z to suspend K1rothic while a form or dialog is open.
- Keep focus on an open dialog when a question arrives and contain plugin dialogs that throw during rendering.
- Show an error when Ctrl+V cannot read the clipboard. Thanks @jimmyallinai.
- Prevent session titles containing newlines from crashing the TUI. Thanks @vishalshekhar.
- Improved message spacing and prevented older history from flashing while scrolling.
- Jump to the first or last message with Home, End, and Ctrl+G in subagent sessions. Thanks @ricky9408.
- Keypad Home, End, Page Up, and Page Down now navigate the transcript like the main keys in terminals that use the kitty keyboard protocol. Thanks @argszero.
- `opencode mini` now uses the agent colors from your config. Thanks @ferdinandyb.
- Return to the `/mcp` list after signing in to an MCP server, with that server still selected. Thanks @Tarquinen.
- Allow favoriting models with Ctrl+F in `/models` when they come from a provider declared in config or an add-on instead of a saved connection. Thanks @Tarquinen.

### Desktop

#### Improvements

- Added a mobile composer dock for touch devices, with 44px action targets and predictable multiline input.
- Added close-other-tabs and close-tabs-after actions to the tab menu.
- Added unread-session grouping in Inbox and failed-run indicators on tabs.
- MCP sign-in now accepts a pasted redirect URL when automatic redirection is unavailable.
- Markdown file previews now display frontmatter as a properties list.
- The command palette shows a date instead of "Xd ago" for sessions 7 or more days old. Hover the time to see the full date and time.
- Prompt history now keeps up to 200 prompts. Past the newest 100, only prompts without attachments are kept.

#### Bug fixes

- Improved prompt submission and timeline behavior during loading, reconnects, retries, scrolling, compaction, and optimistic delivery.
- Surface loading and offline failures in review previews, file search, details, Word pages, and review diffs instead of showing empty or clean results.
- Fixed provider connection, MCP sign-in, settings, and plugin loading flows that could become stuck after failures.
- Preserve drafts, focus, caret position, queued prompts, and selected terminal tabs across failed or concurrent transitions.
- Restart plugins after failed update handoffs and recover the renderer, storage, event stream, and background-service connection from transient failures.
- Corrected V2 file labels and mention syntax. Thanks @velmet and @cheapredwine.
- Attach only the `@mentions` in a line comment that match an existing file or folder, so a comment such as `Check @here` no longer fails the send. Render partial diffs in the review pane when it shows all lines, instead of a blank pane. Thanks @Tarquinen.
- Keep pasted images sendable after the clipboard tool deletes its temporary file. Thanks @lfscqk67.
- While an input method is composing text, Escape, Enter, and Tab go to the input method instead of stopping the agent or picking a suggestion.
- Fixed padding in the WSL distribution picker, the position of worktree and branch labels in Home search results, and the selected ring on the Interface layout setting. Thanks @inuyume.

### SDK

#### Improvements

- Added `client.experimental.job.list()` and its Effect equivalent for listing background shell, subagent, and image jobs, with session, descendant, kind, and status filters.
- Server embedders can provide a custom `fetch` implementation for K1rothic HTTP, model, web, and remote MCP traffic.

### Extensions

#### Improvements

- Added `CodeBlock` and `CodeBlockAction` GUI registries for custom fenced-code rendering and actions.
- GUI plugins can contribute themes through the `Theme` registry.
- Added `ctx.ui.Select`, settings layout components, and menu-row components for native-looking plugin interfaces.
- GUI plugin side panels can set, read, and persist their preferred width.

#### Bug fixes

- Isolated plugin dialogs, Markdown renderers, terminal views, lazy chunks, and artifact viewers so failures do not take down their host surface.

## v2.2.5 — 2026-10-30

### Highlights

- **Worktree and Shell Mode Shortcuts**: Press `⌘⌥O` on macOS or `Ctrl+Alt+O` on Windows and Linux to choose a worktree, and `⌘⌥B` or `Ctrl+Alt+B` to choose its base branch. `⌘⇧X` or `Ctrl+Shift+X` now toggles shell mode in the composer.
- **Send Quotes From the Comment Popup**: Hold `⌘` or `Ctrl` in the quote popup to turn its checkmark into send, or press `⌘Enter` or `Ctrl+Enter`, to send just that quote and comment while leaving the rest of the composer untouched.
- **Percentage Compaction Buffer**: Set `"compaction": { "buffer": "20%" }` in `opencode.json` to keep a share of each model's context window free, so one setting fits models with small and large windows. Token counts still work.

### Core

#### Improvements

- `compaction.buffer` accepts a percentage of the model's context window, such as `"20%"`, in addition to a token count.
- When `read` misses because a folder is missing, the error names that folder and the nearest one that exists.
- When `edit` can't find `oldString`, the error shows the file's closest lines, or says the change is already there.
- Calls to a tool named `bash` now run as `shell` instead of failing, with the same permissions. A plugin tool actually named `bash` still takes precedence.

#### Bug fixes

- MCP servers that send stdio messages larger than 10 MiB no longer get disconnected, and large messages are read much faster.
- Idle locations no longer restart their MCP servers right after shutting down.
- Compaction now caps its prompt at the model's context window when the input limit is larger.
- LiteLLM context window errors now trigger compaction instead of stopping the session.
- Reasoning is no longer turned into plain text when you switch models or resume an interrupted response, which caused request errors on some providers.

### TUI

#### Bug fixes

- The connect menu no longer lists MCP servers, which are managed in their own place.

### Desktop

#### Improvements

- Added keyboard shortcuts to choose a worktree and its base branch, shown in tooltips, and a shortcut to toggle shell mode. The worktree path can be selected to copy the full directory.
- Hold `⌘` or `Ctrl` in the quote popup to send a quote and its comment directly.
- Added flat input surfaces and a compact input size.

#### Bug fixes

- The connect menu no longer lists MCP servers.
- Added the missing top inset to the search field in the recently closed menu.

## v2.2.4 — 2026-10-30

### Highlights

- **Persistent Desktop Terminals**: Desktop terminals now belong to the session, survive server restarts with their scrollback, and stay synchronized with the TUI and other windows. Renamed terminals also keep their names across restarts.
- **Publish Interactive Artifacts**: Enable `"experimental": { "artifacts": true }` in `opencode.json` to let agents publish, update, and serve HTML or static artifacts through the built-in local provider or plugin-provided storage.
- **Guided Claude Agent Setup**: Select **Claude Agent** from the provider picker to copy `claude auth login`, install Claude Code, and verify the connection before continuing to model selection.
- **Choose a Base Branch Quickly**: While creating a worktree, open **Choose base branch** with `⌘⌥.` on macOS or `Ctrl+Alt+.` on Windows and Linux. The command is also available in the command palette and Settings › Shortcuts.

### Core

#### Improvements

- Added opt-in artifacts with `artifact_create`, `artifact_read`, `artifact_update`, and `artifact_delete`, including a built-in local static-file provider.
- Made enabled schedules run under `opencode serve` and coordinated multiple server processes so a schedule fires only once. Schedules remain opt-in through `experimental.schedules`.
- Raised K1rothic Go limits for DeepSeek V4.1 Flash.

#### Bug fixes

- Allowed user, project, and remote configuration to override Console-supplied provider names, limits, variants, settings, and headers. ([#60597](https://github.com/anomalyco/opencode/issues/60597))
- Kept local K1rothic service requests out of environment-configured proxies.
- Replaced Claude Code’s misleading `/login` instruction with `claude auth login`. Thanks [@Tarquinen](https://github.com/Tarquinen).

### TUI

#### Bug fixes

- Preserved prompt cursor styles applied by plugins when themes or unrelated prompt state change.
- Added missing right padding to edit and patch diffs.
- Extended the vertical session-tab activity pulse across the full tab width.

### Desktop

#### Improvements

- Moved terminals to persistent session PTYs shared with the TUI and other windows, with restored scrollback, server-side renaming, and restart persistence.
- Added guided Claude Agent installation, sign-in, connection checking, and recovery from **Needs sign-in**.
- Added **Choose base branch** to the command palette and shortcuts, bound to `⌘⌥.` or `Ctrl+Alt+.`.
- Simplified the session location popover and made long paths easier to read.

#### Bug fixes

- Kept terminal tab clicks and rename fields attached to the intended tab.
- Listed matching commands before sessions in command-palette search.
- Restored copying user messages from an open actions menu.
- Reduced repeated work and allocations while streaming Markdown, especially in long sessions.

### SDK

#### Improvements

- Added `client.experimental.artifacts.providers`, `list`, `create`, `get`, `update`, `delete`, and `view`.
- Extended `client.experimental.persistentPty.update` to rename terminals or clear a user title, and exposed `userTitle` plus `persistent-pty.updated` events.

### Extensions

#### Improvements

- Added `ctx.experimental.artifact.transform(...)` to Effect and Promise plugins for registering artifact providers, capabilities, prompts, and the default provider.

## v2.2.3 — 2026-10-30

### Highlights

- **Use Claude Code in K1rothic**: Install Claude Code, run `claude auth login`, then select **Claude Agent** in `/connect` to use your Claude Code login and models.
- **Faster Long Sessions in Desktop**: Streaming replies and long conversations now do much less rendering work.
- **Desktop Stability Fixes**: Fixes side-panel tabs, repeated "Session not found" toasts, and **Open file** over HTTP.


### Breaking changes

#### TUI plugins require OpenTUI 0.8

`@opencode/plugin` now requires `@opentui/core` and `@opentui/solid` 0.8.0 or later. In OpenTUI 0.8, a ScrollBox's `wrapper`, `viewport`, `content`, and scrollbars are facade objects instead of renderables, and a custom `RenderContext` must implement `clock` and `onAnimationTick`. See the [OpenTUI 0.8.0 release notes](https://opentui.com/docs/releases/0.8.0).

#### Managed policy: `integration.use` covers integrations only

`integration.use` now controls which integration accounts can be used, and the new `mcp.use`, `skill.use`, and `plugin.use` actions control MCP servers, skills, and plugins. Rules with the old `mcp:`, `skill:`, and `plugin:` resource prefixes are converted automatically, but a bare `integration.use` rule no longer applies to MCP servers, skills, or plugins.

### Core

#### Improvements

- Added the built-in **Claude Agent** provider. Install Claude Code, run `claude auth login`, and select **Claude Agent** in `/connect`; `OPENCODE_CLAUDE_PATH` can override the Claude executable. Thanks [@Tarquinen](https://github.com/Tarquinen).
- Added Code Mode JavaScript checks to experimental schedules, including statically authorized tool calls, persistent state, and custom wake messages.
- Added separate managed-policy actions for connecting to integrations and using integrations, MCP servers, skills, and plugins.

#### Bug fixes

- Preserved plugin-provided model variants and delayed dynamic provider fallback until external SDK hooks have run.
- Preserved permission reasons and feedback in MCP failures, and made Code Mode failures match direct tool-call failures.
- Fixed invalid Code Mode schedule checks so creation fails immediately and existing invalid checks pause without repeated execution.
- Removed a session’s persistent terminals when the session is deleted.
- Kept nested tool progress from replacing the parent `execute` call rows.

### TUI

#### Improvements

- Added lazy loading for stored image references when `experimental.media_blob` is enabled. Images are downloaded only for previews, while undo, revert, fork, and prompt recall restore referenced attachments safely.
- Added a distinct marker for the selected composer suggestion in the new designs.

#### Bug fixes

- Fixed PHP syntax highlighting for code blocks without an opening `<?php` tag.
- Preserved `#` in file-search paths unless it introduces a valid line range.
- Kept the configured default cursor style after config reloads.
- Matched the search cursor to the highlighted row when a selection dialog has no query.

### Desktop

#### Improvements

- Added a Desktop spellcheck toggle under **Settings → General** and system-language dictionary selection on Windows and Linux.
- Added `PageUp` and `PageDown` timeline paging from the composer without moving the draft cursor or focus.
- Added independently configurable question notifications and sounds under **Settings → Notifications → Questions**. Thanks [@YuriNek0](https://github.com/YuriNek0).
- Added separate project and worktree actions to the new-session control.
- Added one-click version copying in **Settings → About**.
- Grouped added projects in workspace settings.
- Made question-answer text selectable.
- Adapted the session header to narrow timeline widths.

#### Bug fixes

- Side-panel tabs close again and New tab launchers respond to clicks, fixing a 2.2.2 regression.
- **Open file** in the side panel works again in the web app over HTTP.
- Kept question options and submit controls reachable on mobile.
- Preserved simultaneous request notifications and inbox scroll position when opening sessions.
- Fixed consecutive dropped files so every file mention is inserted into the composer.
- Kept the current `@` and command-menu selection stable while results update under a stationary pointer.
- Fixed `⌘W` side-panel closing and focus restoration when no closable tabs remain.
- Kept the mobile session drawer open while a session loads.
- Restored maximized windows on their saved display and retained renderer permissions across shared-session windows.
- Fixed timeline growth, zoom-end scrolling, highlighting, and DOM-observer performance issues in long sessions.
- Kept models with unknown release dates visible. Thanks [@joe-ieta](https://github.com/joe-ieta).
- Fixed reasoning-capability detection for models that expose reasoning through variants or compatibility metadata.
- Evicted deleted sessions after a `404` instead of retrying or showing repeated errors.
- Fixed the macOS application icon and added the required folder-access description to the app bundle.

### SDK

#### Improvements

- Preserved partial `LLMResponse` output on `AIError.partial` when generation, object generation, or a tool loop fails.
- Unified Effect and Promise tool declarations around `tool(...)`, with optional output schemas and executable or declaration-only tools.
- Added typed OpenRouter `debug`, `models`, `plugins`, `provider`, and `user` options to the Responses route.
- Added `withMediaRefs`, `mediaHashFromUri`, and `MediaRequestOptions` to the Promise client for experimental stored-media references.

#### Bug fixes

- Matched the Promise AI client more closely to the Effect API and accepted typed tools in loops.
- Kept tools whose `execute` handler can throw available to the AI client.
- Continued polling queued media generations when providers return unknown intermediate statuses.
- Stopped sending an incompatible `filename` alongside `file_url` on OpenAI Responses requests.

### Extensions

#### Improvements

- Added persistent-terminal renaming to the process daemon, including capability discovery and user titles that override shell-provided titles until cleared.

#### Bug fixes

- Preserved `null` values in Code Mode text encoding. Thanks [@xiajiahang](https://github.com/xiajiahang).
- Tidied nested Extensions menus.

## v2.2.2 — 2026-10-29

### Highlights

- **Image Generation by Default**: When a connected provider supports image models, agents can now use `experimental_image_generate` without additional configuration. Set its preferred model through `experimental.image_generate.model`.
- **Faster Worktree Selection**: On the new-session screen, click the current Git branch to open that project’s “Run session in” worktree picker directly.
- **Unified Quotes and Annotations**: Timeline quotes, terminal quotes, and browser annotations now share a compact optional-comment editor, while source highlights remain attached to local drafts.

### Core

#### Improvements

- Enabled `experimental_image_generate` by default when an image-capable provider is connected.
- Recorded the start time of each session’s latest execution.

#### Bug fixes

- Rejected persistent terminal requests whose working directory no longer exists.
- Preserved media when sessions are forked or imported.
- Associated image-generation notices with the correct background job.

### TUI

#### Bug fixes

- Preserved captured attachments and their original source paths. Thanks [@OpeOginni](https://github.com/OpeOginni).
- Prevented middle-truncated paths from overflowing at very narrow terminal widths.
- Improved Go usage-limit messages with the reset time and account page link.
- Correctly typed and displayed Go and ChatGPT usage-limit errors.

### Desktop

#### Improvements

- Made the Git branch on the new-session screen open the current project’s worktree picker directly.
- Unified timeline quotes, terminal quotes, and browser annotations around one optional-comment workflow.
- Restored classic question cards by default and added **Settings → Experimental → New question UI** for the redesigned keyboard-oriented dock.
- Added a side-panel tab menu and kept close buttons visible when tabs overflow.
- Moved user-message actions into a compact menu.
- Redesigned the active todo pill to show the current task and concurrent work more clearly.
- Added consistent styling for searchable dialogs and composer pills.

#### Bug fixes

- Stopped queued prompts from dropping frames as their content grows.
- Counted queued quotes and browser annotations as attachments.
- Reported failures to persist composer attachments through the normal error UI.
- Made Markdown fragment links scroll to the referenced heading.
- Kept each tab’s timeline state when switching directories.
- Ordered the inbox’s **Working** shelf by execution start time.
- Fixed side-panel launchers and automatic closing when the final tab is removed.
- Focused the matching navigation arrow while reviewing changes.
- Preserved pending model labels only when a queued prompt actually changes models.
- Added reset details, an account link, and a composer tray for Go usage limits.

### SDK

#### Improvements

- Added `if` and `until` inputs for `client.experimental.schedule.create`, plus schedule check results and output fields.
- Exposed `SessionInfo.time.busy` for the latest execution’s start time.
- Added optional source metadata to prompt file attachments.

### Extensions

#### Improvements

- Added optional `title` and `subtitle` fields to composer notes, source-relative quote positioning, and focus options for composer integrations.

#### Bug fixes

- Corrected visible flowchart edges connected through Merman subgraphs.

## v2.2.1 — 2026-10-29

### Highlights

- **Keep Working Toward a Goal**: Run `/goal <objective>` in the TUI or Desktop to let the session continue until a reviewer confirms the objective is met. Use `/goal pause`, `/goal resume`, or `/goal clear` to control it.
- **Generate Images**: Enable `experimental.image_generate` to let agents create or edit images with the new `image_generate` tool. You can optionally set its default model with `experimental.image_generate.model`.
- **Inspect Background Shells**: Click a running shell in the Desktop activity pill to see its live output and stop it without leaving the menu.
- **New Default Model Picker**: Search favorites, recent models, providers, and variants from the redesigned model picker, which is now the default in Desktop.

### Breaking changes

#### `@opencode/ai` provider removals and renames

These changes affect code that imports `@opencode/ai` directly. They don't change the CLI, Desktop, or the HTTP API.

- The fal, Black Forest Labs, Replicate, and Stability providers are removed, along with their `./providers/fal`, `./providers/black-forest-labs`, `./providers/replicate`, and `./providers/stability` entry points.
- Five legacy entry points are removed. Import the nested paths instead, which 2.2.0 already exports: `./providers/amazon-bedrock-mantle` → `./providers/amazon-bedrock/mantle`, and `./providers/google-vertex-chat`, `-interactions`, `-mistral`, and `-responses` → `./providers/google-vertex/chat`, `/interactions`, `/mistral`, and `/responses`.
- Each provider's `configure()` input type is now named `Config`, for example `Groq.LanguageModelOptions` → `Groq.Config`, and `model()` settings are optional when every setting is optional.

### Core

#### Improvements

- Add `/goal <objective>` with pause, resume, and clear controls, plus automatic progress review until the objective is met.
- Add opt-in scheduled prompts through `/schedule`, agent tools, and `experimental.schedules`.
- Add the opt-in `image_generate` tool for background image creation and editing, with automatic or configured model selection.
- Offer GPT Image 2 after Codex sign-in and add MiniMax and Meta Muse image generation support.
- Add Responses API support for OpenRouter, DigitalOcean, and Venice, including freeform tools.
- Improve snapshot performance by coalescing captures and avoiding repeated ignore-file work.

#### Bug fixes

- Preserve more context headroom when fitting tool output into the context window.
- Retry provider throttling correctly instead of reporting it as context overflow.
- Send image-edit references and image sizes in the formats expected by OpenRouter, Google, and Vercel Grok.
- Keep credential metadata and prompt-cache settings out of model settings and variants.
- Keep Git snapshots working in repositories that use a split index.
- Expose Console web search only when the workspace enables it.
- Improve Code Mode diagnostics for parse errors, stalled awaits, and promise-like search results.

### TUI

#### Improvements

- Show `/goal` status below the prompt and provide a dialog for pausing, resuming, or clearing it.

#### Bug fixes

- Show execution failures that occur before the first model step.
- Keep the activity spinner visible while a continued subagent runs.
- Send pasted image and PDF paths correctly when connected to a local server.
- Improve spacing in an empty `/usage` dialog. Thanks [@Tarquinen](https://github.com/Tarquinen).

### Desktop

#### Improvements

- Add `/reload` to reload configuration without restarting.
- Make the redesigned searchable model picker the default, with dedicated Favorites and Recent sections and keyboard-accessible provider controls.
- Show live output and a Stop action when you select a background shell from the activity pill.
- Show `/goal` state and actions in a composer pill.
- Redesign the integrations dialog and always include K1rothic free models in the model picker.
- Add project, worktree, open-in-app, and terminal actions to the session location menu.
- Refine project and worktree selection, command search, prompt-history focus, composer model labels, and artifact preview controls.
- Highlight quoted timeline content while you write its first comment.
- Keep draft attachment bytes local when using experimental media URIs.

#### Bug fixes

- Follow each plugin server’s configured endpoint when connecting to its event stream.
- Treat the reachable scroll boundary as the end when Desktop zoom is active.
- Prevent shell text from showing through copy buttons and avoid restyling the transcript when closing a side panel.
- Keep rendering malformed tool metadata instead of crashing the timeline.
- Make dropdowns open immediately and keep the new-session location shortcut working after tooltip interactions.
- Remove edge halos from macOS application icons.

### SDK

#### Improvements

- Add `client.experimental.schedule.{create,list,get,pause,resume,delete}` for managing scheduled prompts.
- Group experimental generated-client methods under `client.experimental`; previous locations remain as deprecated aliases until the next minor release.
- Expose compaction through the Promise AI client.
- Add freeform tool support and Responses routes for OpenRouter, DigitalOcean, and Venice.

### Extensions

#### Improvements

- Add the experimental `experimental.idle` Session hook so plugins can continue work before a session goes idle.
- Let Code Mode extension globals return Effects and declare required services.
- Add custom composer-pill popovers for GUI plugins.

## v2.2.0 — 2026-10-27

### Highlights

- Create, install and share [Desktop plugins](https://opencode.ai/docs/build/plugins/gui) (experimental)
- Refreshed the desktop app experience
- Add experimental image and decision generation APIs to plugins and sdk, allowing image generation or decision model (think typesafe, clef, etc) workflows.
- Plugins can now attach and update keyed session instructions with ctx.session.instructions.entry.put/list/remove. Instead of editing the system prompt and busting the prompt cache, each change is added as a small update at the next step. The entries also survive compaction and reverts, and they don't start an extra model turn.
- Restored the Todo tool in desktop via opt-in
- Add configurable prompt cache TTLs per provider/model

### Breaking changes

#### `@opencode/ai` root is now the Promise API

`@opencode/ai` now works like `@opencode/sdk` and `@opencode/client`: the package root exports the Promise API, and the Effect API moved to `@opencode/ai/effect`. `@opencode/ai/promise` is removed, and the wildcard subpath export is replaced with an explicit list of provider and protocol entry points.

```diff
-import { AI } from "@opencode/ai/promise"
-import { LLM } from "@opencode/ai"
+import { AI } from "@opencode/ai"
+import { LLM } from "@opencode/ai/effect"
```

#### The K1rothic GitHub Action is removed

The K1rothic GitHub Action is no longer published. Remove it from your workflows.

#### TUI plugins require OpenTUI 0.7

`@opencode/plugin` now requires `@opentui/core` and `@opentui/solid` 0.7.0, up from 0.6.8 or later. Plugins that depend on OpenTUI 0.6 fail to install until they upgrade. In OpenTUI 0.7, custom renderables read their hooks from their class at construction: assign `renderBefore`, `renderAfter`, and `onLifecyclePass` in the constructor instead of as class fields, call `refreshHooks()` after adding a hook by reflection, and replace `defineNativeIntegration()` with a `static nativeIntegration` declaration. See the [OpenTUI 0.7.0 release notes](https://opentui.com/docs/releases/0.7.0).

### Core

#### Improvements

- Add experimental image and decision generation API endpoints.
- Add image and decision entrypoints for catalog providers.
- Improve integration rebuild performance.
- Let custom model configuration set a model type.
- Let model-list API requests filter by type.
- Make external-directory permission checks use the project's filesystem.
- Reduce memory use when code search finds very large lines.
- Let plugins filter event subscriptions by type.
- Add configurable prompt-cache TTLs.
- Move image resizing off the main process and release idle image memory.
- Reduce repeated session-history loading during a step.
- Add an experimental API for session media and opt-in media URI support.
- Add the machine hostname to `/api/info`.
- Add experimental content-addressed blob storage for session media behind `experimental.media_blob`.
- Start session history from the latest completed compaction.
- Reduce work encoding durable event payloads that are not persisted.
- Expose MCP server titles from `serverInfo`.
- Apply K1rothic Console workspace configuration as a configuration layer.
- Replace experimental evaluations with Decision APIs in the AI pkg, including OpenAI Decisions, System One, and Cloudflare Run models.
- Convert tool schemas once to speed up tool execution.
- Make Git project discovery faster while recognizing repository changes.
- Show K1rothic Console budget limits and Go usage where they block you.
- Record provider-reported session costs.
- Find Git more reliably on macOS.
- Resolve model details once per prompt step.
- Let plugins manage session instruction entries for subsequent model requests.
- Add GPT-6.1 Terra and GPT-6.1 Terra Fast to Sign in with ChatGPT.

#### Bug fixes

- Wait for plugins to finish reloading before each session step and tool call. Thanks [@kernel-oops](https://github.com/kernel-oops) and [@Tarquinen](https://github.com/Tarquinen).
- Size session compaction from the provider's reported token count to preserve usable context.
- Skip unavailable models.dev API entrypoints instead of failing model catalog updates.
- Return a server error with a reference ID when the server cannot encode a response.
- Avoid warming a session while its model request is running.
- Preserve legacy MCP `codemode` settings during migration. Thanks [@tneemo](https://github.com/tneemo).
- Use the correct Vertex AI endpoints for the `eu` and `us` multi-regions.
- Accept Databricks hosts that include `http://` or `https://`.
- Keep files intact when patch edits move a file onto itself.
- Preserve literal `$0` and `$ARGUMENTS` text in custom command input.
- Close project locations concurrently during shutdown.
- Treat equivalent directory paths, including trailing slashes, as one location.
- Send valid tool schemas to Kimi for tuple, default, and keyword-like arguments.
- Expose Code Mode MCP tools directly when the `execute` permission is denied.
- Coordinate OAuth credential refreshes across locations and processes.
- List and search remote Git branches correctly without bare remote names.
- Detect AVIF, HEIC/HEIF, QuickTime, and M4A attachments correctly.
- Reduce memory retained by long-running tool calls and unchanged hooked model requests.
- Load session diffs without reading every message, improving performance for large sessions.
- Keep active locations alive when session events use an equivalent directory path.
- Reload compatibility skills only when their own sources change.
- Avoid publishing redundant catalog updates when configuration is unchanged.
- Avoid booting idle or deleted project locations while polling session forms.
- Wait for plugins before returning agent and provider lists, preventing incomplete catalogs.
- Manage sessions and instruction entries after their project directory is deleted.
- Start fuzzy file search only on first use, reducing project startup work.
- Exit after 10 seconds when shutdown hangs and report pending work.
- Keep the models catalog fresh without redownloading it when unchanged.
- Send xAI Responses `top_k` settings and stop sending unsupported penalties.
- Honor shared parallel tool-call and service-tier settings for Groq.
- Retry throttled requests instead of misreporting them as context overflows.
- Preserve streamed text and reasoning that arrive after an OpenAI Chat finish reason.
- Classify AWS REST JSON errors consistently regardless of where the error type appears.
- Validate large base64 attachments without slowdowns or hangs.
- Retry Bedrock throttling errors as rate limits instead of context overflows. Thanks [@Irish-Joseph](https://github.com/Irish-Joseph).
- Keep working MCP tools available when a server returns malformed ones.
- Match absolute instruction-file globs across directories. Thanks [@heimoshuiyu](https://github.com/heimoshuiyu).
- Use configured provider regions in Bedrock endpoint URLs.
- Handle unknown OpenAI Chat finish reasons without failing the response.
- Avoid unnecessary Azure model updates when endpoint transforms make no change.
- Prefer JPEG for opaque browser screenshots, reducing attachment size.
- Detect generated image types from their bytes when compatible hosts omit the format.
- Keep project services alive while sessions run long tools or wait for input, with a 24-hour inactivity cap.
- Prevent unrelated configuration changes and compatibility-skill update bursts from repeatedly reloading skills.

### TUI

#### Improvements

- Reduce CPU use while animated session-tab pulses are visible.
- List K1rothic Console before K1rothic Go in the integration picker.
- Add `/usage`, model-picker, prompt, sidebar, warning, and error details for K1rothic Console usage limits.
- Make CLI service registration more reliable when concurrent processes update its files.

#### Bug fixes

- Return `opencode run --format json` server connection errors as JSON. Thanks [@andreivince](https://github.com/andreivince).
- Preserve pasted prompt text when copying it back out.
- Reliably update the background service on Windows when its files are briefly locked.
- Keep the background service state directory out of tool shells and identify processes blocking its port.
- Refresh Git branch details after switching branches.
- Keep the TUI running when a plugin slot or route renders bare text. Thanks [@anmol0b](https://github.com/anmol0b) and [@Tarquinen](https://github.com/Tarquinen).
- Accept `--server` and `--standalone` anywhere in supported CLI commands.
- Release closed and background session transcripts to prevent memory growth.
- Connect remote access tunnels through HTTP proxies.
- Keep development builds on a separate server, database, and port from released builds.

### Desktop

#### Improvements

- Manage desktop plugins from Settings › Extensions › Plugins.
- Add a persistent desktop zoom setting.
- Capture heap snapshots in desktop debug builds on `SIGUSR2` when explicitly enabled.
- Show the open session title in the browser tab.
- Show todowrite tasks above the composer.
- Load session history once when returning to a session tab.
- Answer questions with number keys and show multi-select choices as checkboxes.
- Add an always-available Add project action to the location picker.
- Let you rewind or fork from any message.
- Let you edit line comments and copy shell output.
- Render Mermaid diagrams in messages much faster, sized to fit the column.
- Add opt-in memory logging and remote debugging for desktop debug builds.
- Show web sources for a turn behind the experimental Sources setting.
- Jump from a completed shell notification to its shell output.
- Keep the composer usable while the voice-call panel floats.
- Use the Soft Radar activity spinner by default and provide experimental variations.
- Add an experimental new model picker.
- Add experimental Console voice calls in Desktop beta.
- Add a timeline width setting.
- Improve command, session, and model search lists with sticky sections.
- Add search to recently closed sessions.
- Open extension configuration and skills in side tabs.
- Open session extension lists on hover and follow keyboard navigation.
- Add video previews with zoom controls.
- Add generated project avatars and an experimental avatar-style switcher.
- Add recently closed side tabs to the new-tab view.
- Add a searchable prompt history picker.
- Find settings from the command palette.
- Group queued and steered messages, and group consecutive user messages under one metadata line.
- Improve file-tree and folder-picker performance.
- Keep branch search results visible while new results load.
- Add a session-details menu to the session header.
- Show a subagent's model, status, and elapsed time in its composer area.
- Let you delete sessions from tab menus and rename the current session with Ctrl+R.
- Restore session summary and project menu actions.
- Let you place the background-activity capsule at the left, center, right, or hide it.
- Show project and worktree details in the session header and location menu.
- Add text-rendering controls to the debug bar.
- Show elapsed time for background work.
- Improve streamed Markdown rendering reliability and performance.
- Split the side pane and add a draggable bottom pane with tabs.
- Add consistent MCP sign-in and error-status links across connection, session, and Settings views.
- Open multiple file tabs at once and open side-panel content in tabs.
- Move running work to the background when you steer a session.
- Let the timeline scroll beneath the composer while keeping its content visible.
- Simplify Settings into a flat list with a per-server switcher.
- Quote selected timeline or terminal text into the composer.
- Search sessions across online servers from the title bar.
- Add a Reduce motion appearance setting.
- Show projects from all servers in the new-session location picker.
- Pick models from a searchable dialog with favorites and recent models.
- Attach the new-session location picker below the composer.
- Open image previews directly from message and composer thumbnails.
- Start new worktrees from the current branch in the simplified location picker.
- Manage running subagents and shells from the composer activity capsule.
- Sync projects from each server and prioritize projects you use on Home.
- Choose between Focus and Pro interface layouts in Settings.
- Open terminals as side-panel tabs.
- Choose a project and worktree from one new-session location dialog.
- Show subagents as separate timeline rows by default.
- Add a sidebar toggle for vertical tabs.
- Add ⌘1–9 and ⇧⌘[ / ⇧⌘] shortcuts for side-panel tabs.
- Let you choose a new directory or worktree when a session location is unavailable.
- Refresh the Manage models, MCP, and fork dialogs with compact searchable lists.
- Install future Windows desktop updates in about a second.
- Show individual Code Mode tool calls in Execute rows.
- Add a Commentary timeline category and display setting.
- Support `@` links to other sessions in messages.
- Polish spacing, alignment, borders, and typography across the session header, titlebar, composer, file tree, browser pane, timeline, and Settings.

#### Bug fixes

- Prevent duplicate tab shortcuts and remove uninstalled plugin commands from Shortcuts.
- Keep todo items from shrinking in the todo panel.
- Keep question-dock answers and controls positioned correctly when changing questions.
- Keep the @ menu open while it searches.
- Finish quitting after Cmd+Q on macOS. Thanks [@anmol0b](https://github.com/anmol0b).
- Toggle MCP servers for the current session location from Settings.
- Deliver steering messages when an earlier move was missed.
- Keep session and command-palette search results stable while searching.
- Restrict Search projects to the project list.
- Let custom Close tab shortcuts close terminal and browser tabs.
- Prevent live status rows from jumping or leaving gaps above the composer.
- Keep browser tabs still behind open dialogs.
- Keep side-panel content and browser pages visible while the sidebar or panel moves.
- Render session diffs reliably.
- Keep keyboard focus in terminals, side panels, dialogs, and the composer when appropriate.
- Preserve empty browser and side-panel tabs instead of closing them automatically.
- Reduce desktop memory use by releasing closed transcripts, discarded tool-result images, retained UI batches, and aborted timeline work.
- Restore horizontal scrolling and sticky change badges in the file tree.
- Show live Thinking for reasoning-only turns.
- Stop loading older history after completing the initially visible turn and prioritize the first transcript page.
- Keep Home project and session lists reliable during refreshes.
- Keep deleted sessions from reappearing on Home.
- Find sessions immediately in @ mentions, including multi-word titles.
- Keep queued messages editable while changes sync with the server.
- Open image and video URLs in the browser pane.
- Mark submitted generated forms as complete and send each response only once.
- Improve file-view performance with reused views, virtualized medium files, and cached diffs.
- Group untracked folders into one expandable review row.
- Let you paste into the composer from the session view.
- Recover failed beta background servers and preserve their required CLI versions.
- Restore branch selection when starting a new worktree session.
- Keep the running server available while beta updates install.
- Make links in user messages, shell output, and Code Mode output clickable.
- Make Check for Updates always report its result.
- Reopen the last closed side-panel tab with ⇧⌘T and open a browser tab with ⌘T.
- Keep K1rothic keyboard shortcuts working in the browser pane.
- Preview image attachments supplied by file path.
- Apply configured code and UI fonts consistently.
- Keep activity and busy indicators steady while switching sessions.
- Reserve ⇧⌘W for closing the window so ⌘W does not.
- Make image preview transitions resize smoothly without clipping or blocking clicks.
- Keep in-session search reliable alongside titlebar session search.
- Return focus to the prompt after keyboard model selection.
- Open searchable pickers at the top with search focused.
- Keep tables visible beneath sticky headers.
- Fit provider connection steps without shifting a dialog's top edge.
- Give unavailable-server panels clear error styling.
- Make mouse-wheel and keyboard scrolling respond immediately on Linux.
- Keep long Execute tool code contained and show successful Code Mode output.
- Focus the most useful control when dialogs open, including Cancel in delete confirmations.
- Install Windows beta, stable, and nightly builds into separate directories.
- Keep session tabs recoverable when their server becomes unreachable.
- Keep the composer model's provider and session-model resolution consistent with the TUI.
- Reread open files without resetting their scroll position.
- Hide agent names when agents are disabled.
- Polish sidebar, panel, composer, activity, question-dock, loading, and motion behavior across light and dark themes.
- Polish hover states, cursors, tooltips, focus rings, scrollbars, and transitions across desktop controls.

### SDK

#### Improvements

- Add GUI plugin APIs for toasts, dialogs, notifications, tabs, composer controls, and custom UI.

#### Bug fixes

- Fix generated Promise client input types for TypeScript consumers.
- Let SDK clients discard inline tool-result file payloads to reduce memory use.
- Avoid unnecessary catalog refreshes for locations an SDK client has not loaded.
- Restore running sessions created while an SDK client was disconnected.
- Release omitted tool-image payloads from memory instead of retaining their base64 data.

## v2.1.4 — 2026-10-23

### Highlights

- **MCP Input Forms Now Appear**: When an MCP server asks for input during a tool call, the form now shows up instead of the call waiting until it times out. Desktop and web can now show these forms too, including text, number, choice, multiselect, boolean, and URL requests.
- **Background Compaction**: Set `experimental.background_compaction` to `true` to prepare a summary in the background as a session nears its compaction threshold, so automatic compaction does not wait for it. Summaries that are never used still cost tokens.

### Core

#### Improvements

- Added experimental background compaction through `experimental.background_compaction`.
- When a compaction request exceeds the provider limit, older tool output and exchanges are now shortened first, so more useful history survives.
- ChatGPT sign-in context caps are now a documented built-in plugin. Add `"-opencode.provider.openai-context-caps"` to `plugins` to turn them off.
- Added `opencode debug heap-dump [--server <url>]` to capture a running server's heap without restarting it.

#### Bug fixes

- Sessions without their own model now use the selected agent's model.
- Compaction buffers that leave the model no room are now ignored, and more provider context-overflow errors are recognized.
- Agent files that use V2-only fields are now read as V2 agents.
- Codex models that ChatGPT accounts reject are now hidden.
- Imported V1 global sessions are now attributed to the correct project.

### TUI

#### Improvements

- Added an experimental **TUI tools** option in the experiments dialog, which lets agents open and type into the session terminal through `tui_open_terminal` and `tui_write_terminal` without taking keyboard focus.
- After an update restart, the TUI now tells you to start K1rothic again.

#### Bug fixes

- Rows that contain Unicode direction marks, common in Hebrew and Arabic text, no longer shift one column when part of the row redraws.

### Desktop

#### Improvements

- MCP elicitation forms now appear in desktop and web sessions, with controls for structured and URL requests.
- Added **Capture heap snapshots** to the command palette. It saves app-window, main-process, and server snapshots together in Downloads, with native-memory, GPU, and page diagnostics.

#### Bug fixes

- File change counts now appear before their labels in review and file summaries.
- Linux AppImage executable names no longer end in `.desktop`. Thanks [@ImBIOS](https://github.com/ImBIOS).

### SDK

#### Improvements

- Added `connectClientMcp()` for hosting MCP tools in a client over the experimental client MCP WebSocket transport.

### Extensions

#### Bug fixes

- MCP elicitation forms now appear during tool calls instead of the call waiting until it times out. Thanks [@dimitriskourg](https://github.com/dimitriskourg) and [@chrischall](https://github.com/chrischall).
- MCP OAuth login now keeps waiting after unrelated requests reach its callback. Thanks [@reynold-hu](https://github.com/reynold-hu).
- Remote MCP requests now stay open past Bun's fetch idle timeout.
- MCP servers started during initial reconciliation are no longer duplicated, and MCP servers now stop in parallel on shutdown.
- MCP tools whose output schema is not a root object are now accepted.

## v2.1.3 — 2026-10-22

### Highlights

- **Bun 1.4.4 Security Fixes**: K1rothic now runs on Bun 1.4.4, which includes security fixes for Brotli, TLS, HTTP/3, WebSocket, and more, along with updated root certificates.
- **Faster Code Display**: Code blocks, file views, and review diffs in Desktop now use Pierre Highlights, reducing highlighting time and memory use for large files and diffs.
- **Discover and Start Voice Models**: SDK clients can call `client.voice.models()` to find available experimental voice models and supported transports. Connected K1rothic Console workspaces can also host GPT-Live sessions through `client.voice.session()`.

### Core

#### Improvements

- Upgraded the bundled Bun runtime to 1.4.4, which includes [security fixes](https://bun.com/blog/bun-v1.4.4#security) for Brotli, TLS, HTTP/1.1, HTTP/2, HTTP/3, WebSocket, and `fetch`, and updates root certificates to NSS 3.131.1.
- Generated session titles now use the lowest suitable model variant and more focused naming instructions.
- Windows managed services now use port `28894`, avoiding ranges reserved by Windows and WSL mirrored networking.

#### Bug fixes

- Custom provider `baseURL` settings now override catalog model endpoints as expected. Thanks [@Tarquinen](https://github.com/Tarquinen) and [@bercedev](https://github.com/bercedev).
- Compaction summaries can use the same model output limit as normal responses, preventing incomplete summaries.
- Legacy `apply_patch` permissions now migrate to the `edit` permission.
- V1 sessions with relative working directories now migrate using their project worktree. Thanks [@MohammadAlMasalmeh](https://github.com/MohammadAlMasalmeh).
- Unsupported legacy agent colors no longer prevent agents from loading. Thanks [@4sDriven](https://github.com/4sDriven).

### TUI

#### Bug fixes

- The TUI no longer crashes when file watchers are unavailable or system watch limits are exhausted. Thanks [@ANSHSINGH050404](https://github.com/ANSHSINGH050404).

### Desktop

#### Improvements

- Code blocks, streaming output, file views, and review diffs now use Pierre Highlights for faster highlighting and lower memory use on large inputs.

#### Bug fixes

- Renaming a session tab now pastes plain text instead of formatted content.
- Dragging the session scrollbar no longer forces the timeline back to its end.
- RPM packages no longer conflict with build-ID links installed by other Electron applications.

### SDK

#### Improvements

- Added `client.voice.models()` to list experimental voice models, availability, and supported WebRTC or WebSocket transports.
- Voice sessions can now use GPT-Live hosted by a connected K1rothic Console workspace. Hosted sessions expose an ID and support instruction updates through `client.voice.instructions()`.

### Extensions

#### Bug fixes

- MCP results now keep supported media inline, decode textual resources, and save unsupported binary resources to files instead of creating invalid model attachments.
- Updates to MCP instructions, skills, and project references now send only changed entries instead of repeating the full list.

## v2.1.2 — 2026-10-21

### Highlights

- **Clear Free-Limit Recovery**: When your free messages run out, Desktop and the TUI now show the reset time, restore your submitted prompt, and offer direct upgrade or model-switching actions instead of a generic error.
- **Hide Free Models**: Set `OPENCODE_DISABLE_FREE_MODELS=1` or `true` to remove zero-cost models from K1rothic and K1rothic Go catalogs, defaults, and fallbacks.
- **Configurable Location Unloading**: Set `experimental.location_idle_timeout` to a duration such as `"4 hours"`, or to `false`, to control when inactive location services unload.
- **Reliable Fresh Installs**: The installer now creates `~/.zshrc` or Fish’s `config.fish` when missing, adds K1rothic to `PATH`, and tells you to run `exec $SHELL`.

### Core

#### Improvements

- Added `OPENCODE_DISABLE_FREE_MODELS` for hiding free K1rothic and K1rothic Go models.
- Added `experimental.location_idle_timeout`, accepting a duration string or `false`.

#### Bug fixes

- Fixed fresh zsh and Fish installations not adding K1rothic to `PATH` when their configuration file did not exist.
- Kept locations loaded while sessions are waiting for input, running long tools, or owning background jobs.
- Fixed legacy `console.opencode.ai` credentials not being forwarded to `opencode.ai/console`.
- Reused recent Console configuration checks when inference is rejected, avoiding unnecessary repeated checks.

### TUI

#### Improvements

- Added an inline free-limit notice with the reset time and `/connect` and `/models` actions, while restoring the submitted prompt when the composer is empty.
- Restored the animated “Free limit reached” K1rothic Go dialog with **Subscribe**, **Dismiss**, and **Don’t show again** actions.

#### Bug fixes

- Stopped showing redundant failure notifications when the free-message limit is reached.
- Only shows “location unavailable” when the server explicitly reports the location as missing.

### Desktop

#### Bug fixes

- Restored the free-limit dialog, reset-time timeline notice, and submitted prompt after free usage is exhausted. Subscribing to K1rothic Go now updates the current session’s model instead of opening another draft.

### SDK

#### Improvements

- Added `retryAfterMs` to structured session errors so clients can display provider-supplied retry timing.

#### Bug fixes

- Fixed retry timing being dropped from quota, rate-limit, and provider-internal session errors.
- Fixed OpenAI realtime client-secret requests by supplying the required `expires_after.anchor`.

### Extensions

#### Bug fixes

- Fixed Code Mode async jobs interleaving in the middle of statements and losing writes, while preserving concurrent tool calls. Thanks [@RhysSullivan](https://github.com/RhysSullivan)!

## v2.1.0 — 2026-10-20

### Highlights

- **Persistent Terminals on Windows**: Windows users now get persistent PTYs through the same terminal workflow available on macOS and Linux.
- **Todo Lists in the TUI**: Enable `{ "experimental": { "todo": true } }` to give models the `todowrite` tool and display their task list in the session and sidebar.
- **Reliable Long-Running TUI Commands**: Plugin commands, shell calls, and other TUI requests can now run beyond Bun’s five-minute fetch deadline without losing their connection.

### Breaking changes

Version 2.1 makes intentional changes to public SDK, HTTP message/event, and plugin contracts so provider replay data and compaction use consistent names and shapes. Integrations must adopt the new fields. Existing stored sessions, credentials, and older session imports remain readable through compatibility decoders; no database migration is required.

#### Provider replay data is now `native`

Provider-owned replay data previously used different names on different surfaces. Read and write `native` instead; a tool's execution `state` and UI `metadata` are separate and are not renamed.

| Surface | Before | After |
| --- | --- | --- |
| Text and reasoning parts | `state` | `native` |
| Assistant and compaction messages | `providerState` | `native` |
| Text/reasoning lifecycle events and `session.tool.called` | `state` | `native` |
| `session.step.ended`, `session.step.failed`, and `session.compaction.ended` | `providerState` | `native` |
| `session.tool.success` and `session.tool.failed` | `resultState` | `native` |
| Exported replay-data schema | `SessionMessage.ProviderState` | `SessionMessage.Native` |
| Plugin compaction hook result | `SessionCompactionResult.providerState` | `SessionCompactionResult.native` |

#### Tool call and result data share `tool.native`

Tool parts no longer have separate `providerState` and `providerResultState` fields:

```diff
 tool
-  providerState?
-  providerResultState?
+  native?
   state
```

Success and failure events shallow-merge their `native` into the call's existing `native`. Missing result data preserves call data; result values win on duplicate keys. Provider/protocol implementations must use distinct keys when call and result values differ. There is no `state.native`, `resultNative`, or nested `{ call, result }` envelope.

Replay passes the merged blob to the protocol, which reads the fields it needs. Tool calls receive it only for the same provider and model. Provider-run results receive it for the same provider, including after a model switch. Local results receive it only for the same provider and model when the step did not fail. Legacy stored or imported `providerResultState` is merged into `tool.native` when read. Execution status and readable output remain in `tool.state`.

#### Key credential setup answers move to `metadata`

`Credential.Key.configuration` is removed. Public credential writes must put setup-form answers in the existing `metadata` field:

```diff
 { type: "key", key: "...",
-  configuration: { account: "example" }
+  metadata: { account: "example" }
 }
```

Existing stored credentials and `opencode auth import` still accept the old shape. Legacy `configuration` is merged into `metadata`; the legacy configuration value wins when both contain the same key. This compatibility is for storage/import, not a reason to keep sending `configuration` in public writes.

#### Summary compactions reference kept messages

Compaction messages and `session.compaction.started` / `session.compaction.ended` no longer expose `recent`. New summary compactions reference the first message retained verbatim through `metadata.keepID` instead of storing a second, flattened copy:

```diff
 summary compaction
-  recent: "[User]: ... [Assistant]: ..."
+  metadata: { keepID: "msg_..." }
```

History reconstructs the kept text from that message up to the compaction boundary. Forks remap the reference to their copied messages, and compaction hooks can override `keepID` through metadata. Kept text from pre-2.1 compactions and V1 imports remains available as `metadata.recent`. New compactions store the reference, not the duplicated text.

#### Provider compaction windows move to `native.messages`

Completed compactions and `session.compaction.ended` no longer have `providerContext`. The replacement message window now lives in `native.messages`:

```diff
-  providerContext: { version, provenance, messages }
+  native: { messages }
```

Native compaction replay now matches the compaction's provider ID and model ID, rather than route/protocol/endpoint provenance. If they do not match, history uses the original messages. Endpoint changes alone no longer block replay, and request hooks that rewrite the base URL no longer block native compaction or replay.

Summary compactions no longer save the summary call's unused provider data in `native`. A compaction hook's `result.native` is still stored; if it contains `messages`, that window is replayed **instead of** the summary. Old `providerContext` rows and events are converted when read, including the media format used before 2.0.15.

#### Remove the unused `session.compacted` event

The transitional `session.compacted` event is removed from the public event surface. Update event subscriptions and schema imports to use the current compaction lifecycle events, including `session.compaction.started` and `session.compaction.ended`.

### Core

#### Improvements

- Added persistent PTY support for Windows x64 and ARM64.
- Restored the `todowrite` tool behind `{ "experimental": { "todo": true } }`; it accepts the complete list as `{ todos: [{ content, status }] }`.
- Restored session archiving, including archive-state filtering and restoring archived sessions.
- Added support for editing saved permission actions and resource patterns.
- Summary compaction now covers the whole conversation while retaining recent text verbatim, and begins earlier by default to leave more response room.
- Added the `streamUsage` model compatibility option for providers that reject `stream_options`.

#### Bug fixes

- Prevented long-running TUI, `run`, and `mini` requests from hitting Bun’s default fetch deadline. Thanks @Finn763.
- Retried broken-pipe transport failures. Thanks @sdivyanshu90.
- Retried transient failures from buffered model generations instead of immediately failing.
- Ignored provider keep-alives and unknown stream events while continuing to reject malformed known events.
- Limited the OpenAI-compatible `store` field to OpenAI, Azure, and providers that explicitly opt in.
- Preserved more complete context during compaction and stabilized image trimming and instruction baselines to improve prompt-cache reuse. Thanks @rrauenza for the revert fix.
- Ensured shell completion is reported only after output capture finishes, and reported removed running shells as killed.
- Prevented undefined permission metadata from breaking pending-request responses.
- Bounded skill discovery and file watches, and tolerated filesystem permission denials during sandboxed startup.
- Included the root `script/` directory in Nix CLI builds.

### TUI

#### Improvements

- Added todo lists to session output, compact cards, and the sidebar when experimental todo support is enabled.
- `/models` now opens on the current model and preserves the server’s preferred model order.
- Added visible keyboard focus and reverse `Shift+Tab` navigation to export options.

#### Bug fixes

- Kept long-running commands connected beyond Bun’s fetch deadline and restored the composer with an error toast when an existing-session shell command fails. Thanks @Finn763.
- Retried `session.wait` after transport interruptions in `mini`.
- Highlighted the selected file in the diff tree. Thanks @Tarquinen.
- Removed per-row resize listeners from selection dialogs. Thanks @tobwen.
- Corrected spacing above simple-dialog footers.
- Fixed Mermaid flowchart rendering in the TUI when labels contain apostrophes.

### Desktop

#### Bug fixes

- Show free K1rothic models alongside their paid counterparts by default instead of hiding them when they share the same model family and release date.

### SDK

#### Improvements

- Extended the existing experimental server voice API, `client.voice.session(...)`, with Gemini Live support for `gemini-3.8-live*` models over WebSocket. The server uses a stored Google key or `GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY`, or `GOOGLE_API_KEY`.
- Added `client.permission.saved.update(...)` for changing a saved permission’s action or resource.
- Added archive filtering to `client.session.list(...)` and archive updates to `client.session.update(...)`.
- Added `idle` to the supported `client.message.list(...)` type filter.

### Extensions

#### Improvements

- Added paginated `ctx.session.list(...)` to both Effect and Promise plugin APIs.

## v2.0.32 — 2026-10-16

### Highlights

- **Copy the Latest Reply**: Run `/copy` in the TUI to copy the latest assistant message or completed compaction summary instead of the full transcript.
- **Auth Login in Headless Environments**: `opencode auth login` no longer crashes in a container or other headless environment that cannot open a browser; use the URL already printed in the terminal to continue.

### Core

#### Bug fixes

- Prevented `opencode auth login` from crashing when no browser opener such as `xdg-open` is available.
- Gemini sessions now retry or continue after intermittent `MALFORMED_RESPONSE` finishes instead of immediately failing.
- Made snapshot capture resilient to concurrent Git object writes on Windows.

### TUI

#### Improvements

- Changed `/copy` to copy the latest assistant message; the full transcript remains available from the command palette or `/export`.

#### Bug fixes

- `/copy` now copies a completed compaction summary when it is the latest response.

### SDK

#### Improvements

- Added the experimental `client.voice.session(...)` API for server-brokered OpenAI GPT-Live and Realtime WebRTC sessions, OpenAI Realtime WebSocket sessions, and xAI Grok Voice WebSocket sessions. It uses an API key stored on the server or `OPENAI_API_KEY`/`XAI_API_KEY`; ChatGPT sign-in credentials are not used.

## v2.0.30 — 2026-10-15

### Highlights

- **Changed Files by Turn**: Enable **Settings → Preferences → Timeline → Changed files** to see each completed turn’s changed files, line counts, and expandable diffs.
- **Docked TUI Diffs**: Run `/diff` inside a session to open the diff viewer beside your work. Press `f` to switch between the side panel and full screen; the layout adapts automatically to narrower terminals.
- **Keyboard Tab Navigation**: Use **Option+↑/↓** to move between session tabs, or add **Shift** to jump between unread tabs.

### Core

#### Improvements

- Load local glob patterns and remote URLs configured through `instructions`, and refresh them when configuration changes.
- Honor `OPENCODE_DISABLE_CLAUDE_CODE` and `OPENCODE_DISABLE_CLAUDE_CODE_SKILLS` when discovering `.claude` skills.
- Publish a configuration schema that accepts both V1 and V2 configuration shapes during migration.
- Remove the retired session-sharing backend and unavailable `/share` command.

#### Bug fixes

- Use protocol-specific inference endpoints for K1rothic providers and accept `null` namespaces in Responses API function calls.
- Fit compaction output limits to the request actually sent.
- Restore authenticated TinyFish web search by initializing its MCP session. Thanks [@terry-an-investor](https://github.com/terry-an-investor).
- Improve MCP compatibility by skipping unsupported catalog and codemode calls, advertising spec-compliant elicitation capabilities, and accepting `*.localhost` OAuth token endpoints. Thanks [@tsehla42](https://github.com/tsehla42) and [@donbowman](https://github.com/donbowman).
- Treat empty provider and model names as omitted, and substitute an empty value for missing configuration-file references.
- Default the Windows background service to port `45278`.

### TUI

#### Improvements

- Open `/diff` beside the current session by default, retain state when toggling full screen with `f`, and adapt the file tree and patch layout to terminal width.

#### Bug fixes

- Show `/fork`’s pending view reliably and keep it aligned with the file list.
- Correct spacing and inactive key-hint styling in the docked diff panel.

### Desktop

#### Improvements

- Show each completed turn’s changed files, line counts, and expandable diffs when **Settings → Preferences → Timeline → Changed files** is enabled.
- Navigate session tabs with **Option+↑/↓**, or add **Shift** to jump to the previous or next unread tab.
- Display delegations from the iOS app as **Voice** messages.

#### Bug fixes

- Open PowerShell in the selected project directory on Windows.
- Keep project settings accessible when the project folder is missing.
- Show the requested URL while `webfetch` is running.

### Extensions

#### Bug fixes

- Include MCP tool input as `metadata.input` in permission requests, allowing permission hooks to inspect the proposed call. Thanks [@lu-zero](https://github.com/lu-zero).

## v2.0.29 — 2026-10-14

### Highlights

- **Remote Device Pairing**: In **Settings → Pairing**, select **Pair device** to enable OpenTunnel remote access and get a QR code or copyable link.
- **Provider Account Management**: Use the connect dialog or **Settings → Providers** to switch, rename, remove, or add provider accounts.
- **Automatic Response Continuation**: Responses that reach their output-token limit now continue automatically, preserving partial output instead of stopping abruptly.
- **Trackpad Image Navigation**: Pinch to zoom and use two-finger scrolling to pan image and SVG previews. Select **Fit** to reset the view.

### Core

#### Improvements

- Automatically continue responses after an output-token limit, with bounded retries and clearer recovery for truncated tool calls.
- Stabilize access policies under the top-level `policies` configuration key while retaining compatibility with `experimental.policies`.

#### Bug fixes

- Give centrally managed configuration precedence over local and user configuration.
- Allow migrated V1 npm provider configuration to target built-in provider routes.

### TUI

#### Improvements

- Report working sessions and sessions awaiting permission or input through terminal program-status notifications.

### Desktop

#### Improvements

- Pair devices from **Settings → Pairing** through OpenTunnel remote access, with a QR code and copyable link.
- Manage provider accounts from the connect dialog and **Settings → Providers**, including switching, renaming, removal, and adding another account.
- Show session context tokens and accumulated family cost in the session view.
- Pinch to zoom and use two-finger scrolling to pan image and SVG previews; select **Fit** to reset.
- Cycle side-panel tabs with the configured previous-tab and next-tab shortcuts while the side panel is focused.
- Refresh the question composer and clarify timeline notices that apply only to a model variant.
- Refine diff colors and move unread indicators into session tabs.

#### Bug fixes

- Show steered messages as pending immediately and render inline attachments before their server echo arrives.
- Preserve raw media data up to 256 MiB so artifact previews remain available.
- Retain session model selections when the model catalog refreshes.
- Close browser tabs from the address field and suppress incorrect missing-file notices for restored or already-open tabs.
- Prevent a project-store eviction loop during launch and remove hover gaps between vertical tabs.

### SDK

#### Improvements

- Export `lastAssistantWithUsage` from the Solid client to consistently locate the assistant step that determines current context usage.

#### Bug fixes

- Include all paginated child sessions when loading a session family for usage totals.
- Admit inline data-URL files into optimistic pending messages so attachments render immediately.

### Extensions

#### Improvements

- Add `ctx.permission.assert` for Effect and Promise plugins, allowing plugins to use configured permission rules and the native approval prompt.

#### Bug fixes

- Use Figma's public endpoint and default OAuth configuration, and support Git installations and development releases.
- Resolve the Figma plugin peer dependency from its workspace.
- Associate each rejected Promise hook with its own tool call. Thanks [@1052326311](https://github.com/1052326311).

## v2.0.28 — 2026-10-13

### Highlights

- **Per-Project Auto-Accept**: Set **Settings → Projects → Auto-accept permissions** to override the default for one project. You can also press `mod+shift+a` in a session.
- **Release Highlights in the TUI**: After updating, the home screen shows the release highlights once. Run `/highlights` to reopen them, or disable automatic display with `highlights: false` in `cli.json`.
- **Native Windows ARM64 Support**: Windows ARM64 downloads, CLI installs, and desktop updates now use native ARM64 builds instead of x64 emulation.
- **Continuous Gemini Responses**: Long Gemini and Vertex Gemini responses split by the provider now continue automatically as one response, including recovery from a dropped stream after a continuation checkpoint.
- **Official WinGet Packages**: Install V2 with `winget install --id Anomaly.K1rothic -e` or `winget install --id Anomaly.K1rothic.Desktop -e`. K1rothic upgrades WinGet installations through WinGet.

### Core

#### Improvements

- Continued split Gemini and Vertex Gemini responses automatically using provider continuation tokens.
- Added `settings.encoding` with `zstd`, `gzip`, and `none` values for provider, model, and variant HTTP request bodies. ChatGPT authentication defaults to Zstandard compression when no custom `baseURL` is set. Thanks [@esafak](https://github.com/esafak).
- Added provider-level compatibility defaults and `compatibility.cacheFormat` for Anthropic- and Alibaba-style prompt-cache markers.
- Added official WinGet packages and WinGet-aware upgrade and uninstall support.
- Raised the default streamed-chunk timeout from 5 to 15 minutes for models that pause while reasoning.

#### Bug fixes

- Disabled Bun’s fetch idle timeout for provider requests, preventing long-running streams from ending early.
- Preserved mixed CRLF and LF line endings when the edit tool changes files.
- Preserved unknown V1 OpenAI-compatible model options in migrated request bodies.
- Stopped querying Azure resources during startup; Azure connections now ask for the resource name directly.
- Loaded the system configuration directory at the lowest precedence. Thanks [@rntdrts](https://github.com/rntdrts).
- Installed the native CLI and extracted ripgrep without PowerShell on Windows ARM64.

### TUI

#### Improvements

- Added the post-update highlights dialog, `/highlights`, and the `highlights` alert setting.

#### Bug fixes

- Restricted slash-command autocomplete to the start of the prompt. Thanks [@OpeOginni](https://github.com/OpeOginni).
- Reported x64 emulation correctly when the TUI runs on Windows ARM64.
- Removed the stale `todowrite` label from tool output.

### Desktop

#### Improvements

- Added per-project auto-accept permission overrides under **Settings → Projects**, with `mod+shift+a` controlling the current project.
- Added a native **Windows (ARM64)** option to the download page.

#### Bug fixes

- Bundled native ARM64 terminal and CLI binaries in Windows ARM64 desktop builds, and moved emulated x64 installations to native ARM64 updates. Thanks [@mweinbach](https://github.com/mweinbach).
- Included subagent sessions in displayed session costs.
- Loaded image and audio attachments in the review panel and opened video previews in an in-window theatre view.
- Showed submitted prompts immediately and kept the **Working** marker above undelivered steers.
- Fixed tab closing when collapsed side-panel tabs exist and restored focus correctly after stacked dialogs close.

### SDK

#### Improvements

- Added request-body encoding and model/provider cache-format fields to generated client types.
- Exported `CredentialApi` from the Promise client API.

### Extensions

#### Improvements

- Added an optional official Figma plugin with its MCP connection and six bundled Figma skills.
- Exposed `credential.activate` to Effect and Promise server plugins. Thanks [@remorses](https://github.com/remorses).

#### Bug fixes

- Converted rejected Promise-based plugin tools into normal tool failures instead of crashing their execution path.
- Fixed the VS Code extension launching the V2 CLI with the removed `--port` argument. Thanks [@uyencss](https://github.com/uyencss).

## v2.0.27 — 2026-10-12

### Highlights

- **Built-In Worktree Tools**: Ask K1rothic to use `worktree_create`, `worktree_list`, and `worktree_remove` in Code Mode. You can create isolated worktrees, move sessions into them, and remove them with normal edit approval.
- **Safer Remote Pairing**: The first `opencode pair --remote` now warns that it will expose your server and asks for confirmation. For non-interactive use, pass `opencode pair --remote --yes`.
- **Installable Web App**: Use Chrome or Edge’s **Install** button to install the K1rothic web app, including when it runs behind an authenticating proxy.
- **Clear Session Failures**: Desktop and TUI timelines now show execution errors that happen before or between model steps instead of ending without an explanation.
- **Automatic Project Cleanup**: Projects whose directories no longer exist are automatically hidden from the project list. Opening the directory again restores the project.

### Core

#### Improvements

- Added the built-in Code Mode tools `opencode.worktree_create`, `opencode.worktree_list`, and `opencode.worktree_remove`. Removing a worktree requires edit approval, and `force: true` can discard modified or untracked files.
- Added confirmation before `opencode pair --remote` first enables internet access, plus `--yes`/`-y` for scripts and other non-interactive use.
- Automatically archived projects when all known directories disappear. Reopening a project restores it, while surviving clones and linked worktrees keep it active.
- Raised the ChatGPT OAuth input limit for `gpt-6.1-sol` and `gpt-6.1-sol-fast` to 500,000 tokens.
- Added Vertex AI routes for Interactions and Mistral models.

#### Bug fixes

- Fixed updater detection for symlinked home directories and package-manager installations, increased probe timeouts, and now report unavailable updates clearly when the installation method cannot be detected.
- Fixed GitHub Copilot routing for Gemini, Anthropic, and Responses models when live model metadata is unavailable, and accepted interleaved Claude reasoning values.
- Fixed Google Vertex Application Default Credentials when `CLOUDSDK_CONFIG` points to a custom gcloud configuration directory. Thanks [@H-Max](https://github.com/H-Max).
- Prevented ChatGPT token-sharing sessions from sending unsupported mid-session reasoning-effort updates.
- Blocked `file://` access through Code Mode’s `fetch`, which now returns a clear filesystem-access error. Thanks [@ferdinandyb](https://github.com/ferdinandyb).
- Fixed remote workspace file operations so driver-provided filesystem overrides are used correctly.
- Preserved subagent notifications when location services are evicted, and propagated well-known configuration updates across locations with bounded HTTP timeouts.

### TUI

#### Bug fixes

- Displayed session execution failures that occur before or between model steps directly in the timeline.
- Preserved a saved session’s unavailable model selection instead of silently replacing it with a fallback.
- Added syntax highlighting for C++ module interface files such as `.cppm`, `.ixx`, and `.cxxm`.
- Summarized integrations with multiple credentials as a connection count, preventing long labels from crowding the integration name.

### Desktop

#### Improvements

- Made the web app installable from Chrome and Edge, including deployments behind cookie-based authenticating proxies.
- Updated the session column layout and text wrapping for clearer long content.

#### Bug fixes

- Displayed session execution failures that occur before or between model steps directly in the timeline.
- Fixed command-palette selection so newly arriving higher-ranked results become active until you explicitly choose a result.
- Preserved bold, code, emphasis, and strike-through formatting inside Markdown link labels.
- Fixed timeline file links and complete patch rendering, including unusual filenames and patches whose original alignment can be reused.
- Showed complete tool error text when an error is expanded.
- Fixed browser-panel controls, page visibility, corner masks, and closed side-region overlays.
- Made the third-party notices dialog scrollable.

### SDK

#### Improvements

- Added startup plugin seeding to Effect embedded hosts and workerd through `K1rothic.create({ plugins })` and `K1rothicWorkerd.create({ plugins })`.
- Re-exported `WorkspaceDriver`, `EnvironmentDriver`, and `EnvironmentFiles` from `@opencode/sdk/effect`.

#### Bug fixes

- Ensured embedded hosts activate supplied plugins before model discovery, generation, and recovery begin.

### Extensions

#### Improvements

- Extended `BridgeLayout` with viewport dimensions and optional border information so native extension surfaces can track window resizing and preserve rounded card borders.

#### Bug fixes

- Kept desktop browser-panel corner masks and borders aligned while resizing or using custom themes.
- Kept the browser site button clickable after the embedded page takes focus.

## v2.0.26 — 2026-10-08

### Highlights

- **Google Cloud Credentials for Vertex**: Run `/connect`, choose **Vertex**, then select **Google Cloud credentials (gcloud auth or environment)** to use Application Default Credentials. You can choose or enter the Google Cloud project and location.
- **Faster, Safer Session Snapshots**: Session snapshots now add less overhead, recover from interrupted or concurrent captures, restore large selections faster, and pack stored objects to reduce disk usage.
- **Working Transcript Links**: You can click links anywhere in a transcript, including any row of a wrapped URL. Hyperlinks also work in more terminals, and `FORCE_HYPERLINK=1` can enable them when automatic detection does not.
- **Step 5 Preview Free**: You can now select **Step 5 Preview Free** from K1rothic’s free model lineup for a limited time.

### Core

#### Improvements

- Added **Google Cloud credentials (gcloud auth or environment)** to the Vertex connection flow, with project and location choices discovered from environment variables, gcloud configurations, and Application Default Credentials.
- Reduced session snapshot overhead, accelerated multi-file restores, made capture resilient to crashes and concurrent processes, and added lossless background packing of snapshot objects.
- Added **Step 5 Preview Free** to K1rothic’s free models for a limited time and removed the retired **Fledge Alpha Free** listing.

#### Bug fixes

- Prevented working-tree diffs from timing out or stalling the server in repositories with many untracked files by batching Git operations.
- Fixed large revert selections failing when their paths exceeded the operating system’s command-line limit.
- Fixed snapshot and undo handling for literal filenames containing Git pathspec characters, corrupted or locked snapshot indexes, concurrent captures, and project directories whose names begin with `..`.
- Changed `opencode service` remote-access URLs to use a persistent random subdomain rather than a predictable route. Disabling and re-enabling remote access generates a new address.

### TUI

#### Improvements

- Enabled OSC 8 hyperlinks in more terminals, including VS Code and other xterm.js terminals, Zed, mintty, and newer VTE terminals; `FORCE_HYPERLINK=1` now overrides terminal detection.

#### Bug fixes

- Fixed transcript links not opening when clicked, including URLs wrapped across multiple rows.
- Kept activity summaries in place when expanding or collapsing details with `session.verbosity: "low"`.
- Prevented the home-screen version footer from overlapping keyboard hints in short terminals. Thanks [@fihaaade](https://github.com/fihaaade).
