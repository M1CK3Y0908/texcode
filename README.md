<h1 align="center">TexCode</h1>

<p align="center">
  <strong>A fast, native Windows code editor built on Tauri.</strong>
</p>

<p align="center">
  <a href="https://github.com/M1CK3Y0908/texcode/actions/workflows/ci.yml"><img src="https://github.com/M1CK3Y0908/texcode/actions/workflows/ci.yml/badge.svg?branch=main" alt="Windows CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Platform-Windows%2010%2F11-0078D4" alt="Windows 10 and 11">
  <img src="https://img.shields.io/badge/Tauri-2-FFC131" alt="Tauri 2">
</p>

---

TexCode is a Windows-focused code editor with a Monaco workbench, integrated terminal, Git, extension support. The desktop shell is written in Rust with [Tauri 2](https://tauri.app/); the renderer is TypeScript and Vite. It runs in the WebView2 runtime that ships with modern Windows instead of bundling a separate browser.

> **Windows only.** This repository targets Windows 10/11 x64 (`x86_64-pc-windows-msvc`) and produces an NSIS installer. macOS and Linux source, bundles and CI targets have been removed. Shared TypeScript/Rust modules still contain their original cross-platform guards where they belong to the shared editor code; they are not supported build targets.

## Features

- Monaco editor with syntax highlighting and basic IntelliSense
- File explorer, multi-file editing, search and replace
- Integrated PowerShell, cmd, Git Bash and WSL terminals
- Git status, diff, log, stage, commit, branch, push/pull/fetch, stash and reset
- Built-in themes and the optional VS Code extension catalog
- Extension marketplace through the public [Open VSX](https://open-vsx.org/) registry
- Local SQLite storage, settings and window-state persistence
- Rust/WASM extension runtime and extension host

## Requirements

For development and building on Windows:

- Windows 10 or 11 x64
- [Node.js 24](https://nodejs.org/) and npm
- [Rust](https://rustup.rs/) stable 1.91 or newer with the MSVC target:
  ```powershell
  rustup default stable-x86_64-pc-windows-msvc
  ```
- Visual Studio 2022 Build Tools with **Desktop development with C++** and a Windows 10/11 SDK
- Microsoft Edge WebView2 Runtime (included with Windows 11; the installer can bootstrap it on Windows 10)

## Getting Started

Run these commands in PowerShell from the repository root:

```powershell
git clone https://github.com/M1CK3Y0908/texcode.git
cd texcode
npm ci
npm run tauri dev
```

The editor opens with a small built-in theme/extension fallback when the optional extension catalog is absent.

### Optional: install the built-in extension catalog

```powershell
npm run setup:full
```

This looks for a local Windows VS Code installation and copies its built-in extensions into the git-ignored `extensions/` directory. If VS Code is not installed it downloads the Windows x64 archive for the pinned upstream version. AI-only upstream extensions are excluded from the catalog. The normal build does not require this step.

### Build the Windows installer

```powershell
npm ci
npm run tauri build
```

The NSIS installer is written under `target\release\bundle\nsis\` (or `target\x86_64-pc-windows-msvc\release\bundle\nsis\` when an explicit target is passed). `npm run tauri build` runs the frontend production build first.

For a shell-only frontend check:

```powershell
npm run build
```

To verify the Rust workspace without making an installer:

```powershell
cargo check --workspace
```

## Extensions and updates

- **Marketplace:** TexCode talks directly to the public Open VSX search, metadata and VSIX endpoints (`https://open-vsx.org/api`). It no longer depends on the former upstream marketplace proxy.
- **Updates:** automatic updates are disabled in a stock build. There is no update endpoint or signing key baked into the repository. Update commands return a disabled state unless a feed and key are configured explicitly for your own release channel.
- **Releases:** pushing a `v*` tag runs the Windows release workflow, builds the NSIS installer on `windows-latest` and publishes it as a GitHub Release asset. Installers are unsigned unless you add your own code-signing credentials. The workflow does not use upstream cloud storage or signing secrets.

## How It's Built

TexCode maps the VS Code Electron architecture onto Tauri:

| VS Code (Electron) | TexCode (Tauri) |
|---|---|
| Electron main process | Tauri Rust backend |
| `BrowserWindow` | `WebviewWindow` |
| `ipcMain` / `ipcRenderer` | `invoke()` + Tauri events |
| Node.js `fs`, `pty`, etc. | Rust commands (`std::fs`, `portable-pty`) |
| Menu / Dialog / Clipboard | Tauri plugins and native Windows window controls |
| Renderer (DOM + TypeScript) | Monaco + TypeScript workbench in WebView2 |
| Extension host | Node/WASM extension host managed by Tauri |

### Project layout

```text
texcode/
├── src/                     # TypeScript workbench (Monaco editor, panels, services)
├── src-tauri/               # Rust desktop backend and Tauri configuration
│   └── src/commands/        # fs, terminal, git, search, extensions, ...
├── crates/                  # Rust support crates (texcode-*): git, LSP, terminal, ...
├── texcode-extension-sdk/   # Rust/WASM extension SDK
├── extensions-rust/         # Built-in language extensions
├── scripts/                 # Windows build, metadata and post-build scripts
├── index.html
└── package.json
```

### Tech stack

| Layer | Technology |
|---|---|
| Renderer | TypeScript, Vite 6, Monaco Editor |
| Desktop shell | Rust, Tauri 2, WebView2 |
| Terminal | xterm.js + portable-pty |
| Syntax / themes | vscode-textmate, vscode-oniguruma (WASM) |
| File watching | `notify` |
| Search / context | dashmap, rayon, regex, SQLite via rusqlite |
| Extension registry | Open VSX |

For more detail, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## Contributing

Contributions are welcome. Open an issue or pull request at [M1CK3Y0908/texcode](https://github.com/M1CK3Y0908/texcode). Keep changes focused and verify at least:

```powershell
npm run build
cargo check --workspace
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for coding guidelines.

## Provenance and License

TexCode is a renamed, Windows-focused derivative of the open-source **SideX** editor ([upstream repository](https://github.com/Sidenai/sidex)). SideX in turn is a port of [Visual Studio Code (Code - OSS)](https://github.com/microsoft/vscode). Both upstream projects are MIT licensed.

Copyright notices for Microsoft Corporation, Siden Technologies Inc. and TexCode contributors are retained. TexCode is not affiliated with or endorsed by Microsoft or Siden Technologies. See [LICENSE](./LICENSE).
