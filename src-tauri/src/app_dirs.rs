//! Application directory resolution for TexCode on Windows.
//!
//! User data lives under `%APPDATA%/TexCode`, matching the convention used by
//! desktop editors. This module intentionally has no Unix fallback: TexCode is
//! built for Windows only.

use std::path::PathBuf;

const APP_NAME: &str = "TexCode";

/// Returns the primary application data directory for TexCode.
///
/// Settings, databases, logs and other user state live below this path.
pub fn app_data_dir() -> PathBuf {
    dirs::config_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join(APP_NAME)
}

/// Returns the application data directory, creating it when necessary.
pub fn resolve_and_migrate() -> PathBuf {
    let dir = app_data_dir();
    let _ = std::fs::create_dir_all(&dir);
    dir
}
