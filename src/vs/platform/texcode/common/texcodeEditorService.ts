/*---------------------------------------------------------------------------------------------
 *  TexCode Editor Bridge
 *  Intercepts high-level editor operations and forwards them to the Rust
 *  `texcode-editor` / `texcode-text` crates via Tauri IPC.
 *--------------------------------------------------------------------------------------------*/

import { invoke } from '../../../texcode-bridge.js';

export class TexCodeEditorBridge {
	private static instance: TexCodeEditorBridge;

	static getInstance(): TexCodeEditorBridge {
		if (!TexCodeEditorBridge.instance) {
			TexCodeEditorBridge.instance = new TexCodeEditorBridge();
		}
		return TexCodeEditorBridge.instance;
	}

	// --- File operations (texcode-text) ---

	async readFile(path: string): Promise<string> {
		return invoke<string>('read_file', { path });
	}

	async writeFile(path: string, content: string): Promise<void> {
		return invoke<void>('write_file', { path, content });
	}

	// --- Language detection (texcode-syntax) ---

	async detectLanguage(filename: string): Promise<string> {
		try {
			return await invoke<string>('syntax_detect_language', { filename });
		} catch {
			return 'plaintext';
		}
	}

	// --- Git status (texcode-git) ---

	async getGitStatus(repoRoot: string): Promise<any> {
		return invoke('git_status', { repoRoot });
	}

	// --- Search (texcode-workspace) ---

	async searchInFiles(dir: string, query: string): Promise<any> {
		return invoke('search_text', { dir, query });
	}

	// --- Settings (texcode-settings) ---

	async getSettings(section?: string): Promise<any> {
		return invoke('settings_get', { section: section ?? null });
	}

	// --- Theme (texcode-theme) ---

	async getThemeList(): Promise<any[]> {
		return (await invoke<any[]>('theme_list')) ?? [];
	}

	async getThemeData(id: string): Promise<any> {
		return invoke('theme_get', { id });
	}
}
