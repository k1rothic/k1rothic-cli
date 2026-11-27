<p align="center">
  <a href="https://k1rothic.ai">
    <picture>
      <source srcset=".github/assets/logo-ornate-dark.svg" media="(prefers-color-scheme: dark)">
      <source srcset=".github/assets/logo-ornate-light.svg" media="(prefers-color-scheme: light)">
      <img src=".github/assets/logo-ornate-light.svg" alt="K1rothic logo">
    </picture>
  </a>
</p>
<p align="center">Открытый AI-агент для программирования.</p>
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

### Установка

```bash
# YOLO
curl -fsSL https://k1rothic.ai/v2/install | bash

# Менеджеры пакетов
npm i -g @k1rothic/cli@latest      # или bun/pnpm/yarn
brew install anomalyco/tap/k1rothic-v2 # macOS и Linux (рекомендуем, всегда актуально)
brew install k1rothic              # macOS и Linux (официальная формула brew, обновляется реже)
sudo pacman -S k1rothic            # Arch Linux (Stable)
paru -S k1rothic-beta              # Arch Linux (Latest from AUR)
mise use -g k1rothic               # любая ОС
nix run github:anomalyco/k1rothic  # Nix
```

> [!TIP]
> Перед установкой удалите версии старше 0.1.x.

### Десктопное приложение (BETA)

K1rothic также доступен как десктопное приложение. Скачайте его с [k1rothic.ai/download](https://k1rothic.ai/download).

| Платформа             | Загрузка                           |
| --------------------- | ---------------------------------- |
| macOS (Apple Silicon) | `k1rothic-desktop-mac-arm64.dmg`   |
| macOS (Intel)         | `k1rothic-desktop-mac-x64.dmg`     |
| Windows               | `k1rothic-desktop-win-x64.exe`     |
| Linux                 | `.deb`, `.rpm` или AppImage        |

```bash
# macOS (Homebrew)
brew install --cask k1rothic-desktop
```

#### Каталог установки

Скрипт установки устанавливает K1rothic в `$HOME/.k1rothic/bin`.

### Agents

В K1rothic есть два встроенных агента, между которыми можно переключаться клавишей `Tab`.

- **build** - По умолчанию, агент с полным доступом для разработки
- **plan** - Агент только для чтения для анализа и изучения кода
  - По умолчанию запрещает редактирование файлов
  - Запрашивает разрешение перед выполнением bash-команд
  - Идеален для изучения незнакомых кодовых баз или планирования изменений

Также включен сабагент **general** для сложных поисков и многошаговых задач.
Он используется внутренне и может быть вызван в сообщениях через `@general`.

Подробнее об [agents](https://k1rothic.ai/docs/agents).

### Документация

Больше информации о том, как настроить K1rothic: [**наши docs**](https://k1rothic.ai/docs).

### Вклад

Если вы хотите внести вклад в K1rothic, прочитайте [contributing docs](./CONTRIBUTING.md) перед тем, как отправлять pull request.

### Разработка на базе K1rothic

Если вы делаете проект, связанный с K1rothic, и используете "k1rothic" как часть имени (например, "k1rothic-dashboard" или "k1rothic-mobile"), добавьте примечание в README, чтобы уточнить, что проект не создан командой K1rothic и не аффилирован с нами.

---

**Присоединяйтесь к нашему сообществу** [Discord](https://discord.gg/k1rothic) | [X.com](https://x.com/k1rothic)
