<p align="center">
  <a href="https://k1rothic.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="K1rothic logo">
    </picture>
  </a>
</p>
<p align="center">The open source AI coding agent.</p>
<p align="center">
  <a href="https://k1rothic.ai/discord"><img alt="Discord" src="https://img.shields.io/discord/1391832426048651334?style=flat-square&label=discord" /></a>
  <a href="https://www.npmjs.com/package/@k1rothic/cli"><img alt="npm" src="https://img.shields.io/npm/v/@k1rothic/cli?style=flat-square" /></a>
  <a href="https://github.com/anomalyco/k1rothic/actions/workflows/release.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/anomalyco/k1rothic/release.yml?style=flat-square&branch=dev" /></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a> |
  <a href="README.vi.md">Tiếng Việt</a>
</p>

[![K1rothic Terminal UI](services/site/public/v1/docs/assets/lander/screenshot.png)](https://k1rothic.ai)

---

### Installation

```bash
# YOLO
curl -fsSL https://k1rothic.ai/v2/install | bash

# Package managers
npm i -g @k1rothic/cli@latest      # or bun/pnpm/yarn
brew install anomalyco/tap/k1rothic-v2 # macOS and Linux (recommended, always up to date)
brew install k1rothic              # macOS and Linux (official brew formula, updated less)
sudo pacman -S k1rothic            # Arch Linux (Stable)
paru -S k1rothic-beta              # Arch Linux (Latest from AUR)
mise use -g k1rothic               # Any OS
nix run github:anomalyco/k1rothic  # Nix
```

> [!TIP]
> Remove versions older than 0.1.x before installing.

### Desktop App (BETA)

K1rothic is also available as a desktop application. Download it from [k1rothic.ai/download](https://k1rothic.ai/download).

| Platform              | Download                           |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `k1rothic-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `k1rothic-desktop-mac-x64.dmg`     |
| Windows               | `k1rothic-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm`, or `.AppImage`     |

```bash
# macOS (Homebrew)
brew install --cask k1rothic-desktop
```

#### Installation Directory

The install script installs K1rothic to `$HOME/.k1rothic/bin`.

### Agents

K1rothic includes two built-in agents you can switch between with the `Tab` key.

- **build** - Default, full-access agent for development work
- **plan** - Read-only agent for analysis and code exploration
  - Denies file edits by default
  - Asks permission before running bash commands
  - Ideal for exploring unfamiliar codebases or planning changes

Also included is a **general** subagent for complex searches and multistep tasks.
This is used internally and can be invoked using `@general` in messages.

Learn more about [agents](https://k1rothic.ai/docs/agents).

### Documentation

For more info on how to configure K1rothic, [**head over to our docs**](https://k1rothic.ai/docs).

### Contributing

If you're interested in contributing to K1rothic, please read our [contributing docs](./CONTRIBUTING.md) before submitting a pull request.

### Building on K1rothic

If you are working on a project that's related to K1rothic and is using "k1rothic" as part of its name, for example "k1rothic-dashboard" or "k1rothic-mobile", please add a note to your README to clarify that it is not built by the K1rothic team and is not affiliated with us in any way.

---

**Join our community** [Discord](https://discord.gg/k1rothic) | [X.com](https://x.com/k1rothic)
