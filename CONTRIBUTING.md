# Contributing to TexCode

Thanks for helping improve TexCode. The project is a Windows-only desktop editor built with Tauri, Rust, TypeScript and (for the optional AI server) Go.

## Quick Start

```powershell
git clone https://github.com/M1CK3Y0908/texcode.git
cd texcode
npm ci
npm run tauri dev
```

See the [README](./README.md) for prerequisites. The optional built-in extension catalog can be installed with `npm run setup:full`; the editor also builds without it.

## Submitting Changes

1. Fork [M1CK3Y0908/texcode](https://github.com/M1CK3Y0908/texcode) and create a branch.
2. Keep each pull request focused on one feature or fix.
3. Run the relevant checks below.
4. Open a pull request describing what changed and how it was verified.

Report bugs and feature requests through [GitHub Issues](https://github.com/M1CK3Y0908/texcode/issues).

## Checks

Run these from the repository root on Windows:

```powershell
npm run build
cargo check --workspace
```

To exercise the Go agent server:

```powershell
Set-Location texcodeai\texcode-server
go build -tags fts5 -o texcode-server.exe ./cmd/server
```

A full installer build is available with `npm run tauri build`. It requires Rust's MSVC toolchain and Visual Studio Build Tools. TypeScript typechecking, Prettier and ESLint are not currently clean in the inherited codebase and are not required gates.

## Code Guidelines

### TypeScript

- Follow the existing VS Code workbench patterns.
- Use `.js` extensions in relative imports (ES modules).
- Keep platform checks from the shared editor code unless a change is Windows-specific.
- Settings, commands and CSS names added for TexCode should use the `texcode` namespace.

### Rust

- Tauri commands belong in `src-tauri/src/commands/` and are registered in `src-tauri/src/lib.rs`.
- Use `Result<T, String>` for command return types and `tokio` for async work.
- Keep the desktop crate Windows-only. The build fails fast on non-Windows targets.
- Workspace crates use the `texcode-*` name and live under `crates/`.

### Go agent server

- Location: `texcodeai/texcode-server`.
- Build with `go build -tags fts5 -o texcode-server.exe ./cmd/server`.
- Keep it local-first: no required account or hosted backend; provider credentials come only from the process environment (`TEXCODE_PROVIDER_<PROVIDER>_KEY` / `_BASE_URL` / `_AUTH`).
- cgo is required for SQLite, so a C compiler (MinGW-w64) must be available on Windows.

### General

- Do not add macOS/Linux build targets, bundles, signing steps or hosted infrastructure tied to the upstream project.
- Do not commit secrets, signing keys or generated build output.
- Retain upstream copyright and license notices; see [LICENSE](./LICENSE).

## Project Layout

- `src/vs/` — TypeScript workbench and Monaco editor integration.
- `src-tauri/` — Rust desktop shell, commands and Windows configuration.
- `texcodeai/texcode-server/` — Go local agent server.
- `crates/` — Rust support crates (`texcode-*`).
- `texcode-extension-sdk/` and `extensions-rust/` — extension SDK and built-in language extensions.
- `ARCHITECTURE.md` — How the VS Code architecture maps to Tauri.

## License

By contributing, you agree that your contributions are licensed under the MIT License. Copyright notices for Microsoft Corporation and Siden Technologies Inc. must be preserved.
