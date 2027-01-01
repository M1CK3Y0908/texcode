// Populate the optional built-in VS Code extension catalog on Windows.
//
// This is only needed for `npm run setup:full`. The normal `npm run build`
// works without the catalog and uses TexCode's built-in theme fallbacks.
// The catalog is generated state under extensions/ and is never committed.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EXTENSIONS_DIR = join(ROOT, 'extensions');
const VSCODE_VERSION = '1.115.0';
const ARCHIVE_URL = `https://update.code.visualstudio.com/${VSCODE_VERSION}/win32-x64-archive/stable`;

// AI-only extensions shipped in the upstream VS Code catalog. TexCode does not
// include AI features, so keep them out of the local built-in catalog.
const EXCLUDED_EXTENSIONS = new Set([
	'copilot',
	'TypeScriptTeam.jsts-chat-features',
	'prompt-basics',
]);

function removeExcludedExtensions() {
	for (const name of EXCLUDED_EXTENSIONS) {
		rmSync(join(EXTENSIONS_DIR, name), { recursive: true, force: true });
	}
}

function directories(path) {
	if (!existsSync(path)) {
		return [];
	}
	return readdirSync(path, { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => join(path, entry.name));
}

function hasExtensionCatalog(path) {
	return directories(path).length > 10;
}

function copyCatalog(source) {
	mkdirSync(EXTENSIONS_DIR, { recursive: true });
	for (const entry of readdirSync(source)) {
		if (EXCLUDED_EXTENSIONS.has(entry)) {
			continue;
		}
		cpSync(join(source, entry), join(EXTENSIONS_DIR, entry), { recursive: true, force: true });
	}
	removeExcludedExtensions();
	console.log(`Copied ${readdirSync(EXTENSIONS_DIR).length} built-in extensions from ${source}`);
}

function findLocalCatalog() {
	const roots = [
		join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Microsoft VS Code'),
		join(process.env.ProgramFiles ?? '', 'Microsoft VS Code'),
		join(process.env['ProgramFiles(x86)'] ?? '', 'Microsoft VS Code'),
	];

	for (const root of roots) {
		// Current VS Code installs place resources under a versioned directory,
		// e.g. %LOCALAPPDATA%\Programs\Microsoft VS Code\<id>\resources\app.
		for (const base of [root, ...directories(root)]) {
			const catalog = join(base, 'resources', 'app', 'extensions');
			if (hasExtensionCatalog(catalog)) {
				return catalog;
			}
		}
	}
	return null;
}

async function downloadCatalog() {
	const tempRoot = join(os.tmpdir(), `texcode-vscode-extensions-${process.pid}`);
	const archive = join(tempRoot, 'vscode-win32-x64.zip');
	const extractDir = join(tempRoot, 'extracted');
	mkdirSync(extractDir, { recursive: true });

	try {
		console.log(`No local VS Code catalog found. Downloading VS Code ${VSCODE_VERSION} for Windows x64...`);
		const response = await fetch(ARCHIVE_URL);
		if (!response.ok) {
			throw new Error(`download failed: HTTP ${response.status}`);
		}
		const bytes = Buffer.from(await response.arrayBuffer());
		writeFileSync(archive, bytes);
		console.log(`Downloaded ${(bytes.length / 1024 / 1024).toFixed(1)} MB; extracting...`);

		// Windows PowerShell ships with Expand-Archive and handles the deeply
		// nested paths in the VS Code archive reliably.
		const extract = spawnSync(
			'powershell.exe',
			['-NoProfile', '-NonInteractive', '-Command', `Expand-Archive -LiteralPath '${archive.replaceAll("'", "''")}' -DestinationPath '${extractDir.replaceAll("'", "''")}' -Force`],
			{ stdio: 'inherit' },
		);
		if (extract.status !== 0) {
			throw new Error(`archive extraction failed with exit code ${extract.status}`);
		}

		for (const base of [extractDir, ...directories(extractDir)]) {
			const catalog = join(base, 'resources', 'app', 'extensions');
			if (hasExtensionCatalog(catalog)) {
				copyCatalog(catalog);
				return;
			}
		}
		throw new Error('VS Code archive did not contain resources/app/extensions');
	} finally {
		rmSync(tempRoot, { recursive: true, force: true });
	}
}

if (hasExtensionCatalog(EXTENSIONS_DIR)) {
	removeExcludedExtensions();
	console.log(`extensions/ already populated (${directories(EXTENSIONS_DIR).length} entries); skipping.`);
	process.exit(0);
}

const localCatalog = findLocalCatalog();
if (localCatalog) {
	copyCatalog(localCatalog);
	process.exit(0);
}

try {
	await downloadCatalog();
} catch (error) {
	console.error(`Could not install the optional extension catalog: ${error instanceof Error ? error.message : String(error)}`);
	console.error('TexCode still builds without it; run "npm run build" to use the built-in theme fallbacks.');
	process.exit(1);
}
