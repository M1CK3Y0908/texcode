//! Windows installer backend.
//!
//! TexCode is a Windows-only build. The installer backend takes the
//! downloaded artifact and leaves the application ready for
//! [`super::manager::UpdateManager::quit_and_install`] to relaunch.

use std::path::Path;

use crate::UpdateResult;

pub mod windows;

/// Applies the downloaded update by launching the NSIS or MSI installer.
pub async fn install(artifact: &Path) -> UpdateResult<()> {
    windows::install(artifact).await
}

/// Launches the updated Windows executable after the app has exited.
pub fn relaunch(install_root: &Path) -> UpdateResult<()> {
    windows::relaunch(install_root)
}
