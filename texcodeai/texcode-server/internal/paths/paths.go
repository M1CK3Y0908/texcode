package paths

import (
	"os"
	"path/filepath"
	"strings"
)

// ExpandUser expands a leading "~" or "~/" in a path to the user's home
// directory. Environment variables like TEXCODE_DATA_DIR are often set with a
// literal tilde that the shell never expanded; Go treats that as a relative
// path and silently creates a "./~" directory, so we expand it here.
func ExpandUser(p string) string {
	if p == "~" || strings.HasPrefix(p, "~/") || strings.HasPrefix(p, `~\`) {
		if home, err := os.UserHomeDir(); err == nil {
			return filepath.Join(home, strings.TrimPrefix(p[1:], string(filepath.Separator)))
		}
	}
	return p
}

// TexCodeHome returns the root of texcode's user-level state directory.
// Defaults to ~/.texcode but can be overridden via TEXCODE_HOME.
func TexCodeHome() string {
	if env := os.Getenv("TEXCODE_HOME"); env != "" {
		return ExpandUser(env)
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return filepath.Join(os.TempDir(), ".texcode")
	}
	return filepath.Join(home, ".texcode")
}

// GlobalConfig returns the path to the global config file (~/.texcode/config.json).
func GlobalConfig() string {
	return filepath.Join(TexCodeHome(), "config.json")
}

// GlobalMCP returns the path to the global MCP server definitions (~/.texcode/mcp.json).
func GlobalMCP() string {
	return filepath.Join(TexCodeHome(), "mcp.json")
}

// GlobalSkillsDir returns the path to user-global skills (~/.texcode/skills/).
func GlobalSkillsDir() string {
	return filepath.Join(TexCodeHome(), "skills")
}

// GlobalRulesDir returns the path to user-global rules (~/.texcode/rules/).
func GlobalRulesDir() string {
	return filepath.Join(TexCodeHome(), "rules")
}

// GlobalAgentsDir returns the path to user-global custom subagents (~/.texcode/agents/).
func GlobalAgentsDir() string {
	return filepath.Join(TexCodeHome(), "agents")
}

// PlansDir returns the path to agent plan files (~/.texcode/plans/).
func PlansDir() string {
	return filepath.Join(TexCodeHome(), "plans")
}

// StateDB returns the path to the global BoltDB state file (~/.texcode/state.db).
func StateDB() string {
	return filepath.Join(TexCodeHome(), "state.db")
}

// ProjectsDir returns the root projects directory (~/.texcode/projects/).
func ProjectsDir() string {
	return filepath.Join(TexCodeHome(), "projects")
}

// ProjectDir returns the per-project state directory for a given workspace path.
// The workspace path is converted to a slug: absolute path with "/" replaced by "-"
// and the leading separator removed. Example:
//
//	/Users/bob/code/myapp → Users-bob-code-myapp
func ProjectDir(workspacePath string) string {
	slug := WorkspaceSlug(workspacePath)
	return filepath.Join(ProjectsDir(), slug)
}

// WorkspaceSlug converts an absolute workspace path to a directory-safe slug.
func WorkspaceSlug(workspacePath string) string {
	abs, err := filepath.Abs(workspacePath)
	if err != nil {
		abs = workspacePath
	}
	abs = filepath.Clean(abs)
	slug := strings.TrimPrefix(abs, string(filepath.Separator))
	slug = strings.ReplaceAll(slug, string(filepath.Separator), "-")
	return slug
}

// ProjectMemoryDB returns the SQLite memory database path for a workspace.
func ProjectMemoryDB(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "memory.db")
}

// ProjectMemoryMD returns the human-readable memory markdown path for a workspace.
func ProjectMemoryMD(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "memory.md")
}

// ProjectTranscriptsDir returns the transcripts directory for a workspace.
func ProjectTranscriptsDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "transcripts")
}

// ProjectTerminalsDir returns the terminals directory for a workspace.
func ProjectTerminalsDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "terminals")
}

// ProjectAssetsDir returns the assets directory for a workspace.
func ProjectAssetsDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "assets")
}

// ProjectToolsDir returns the tool output cache directory for a workspace.
func ProjectToolsDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "tools")
}

// ProjectCanvasesDir returns the canvases directory for a workspace.
func ProjectCanvasesDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "canvases")
}

// ProjectUploadsDir returns the uploads directory for a workspace.
func ProjectUploadsDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "uploads")
}

// ProjectMCPDir returns the MCP tool descriptor cache directory for a workspace.
func ProjectMCPDir(workspacePath string) string {
	return filepath.Join(ProjectDir(workspacePath), "mcps")
}

// InRepoRulesDir returns the in-repo rules directory (<project>/.texcode/rules/).
// This is the ONLY state we write inside the user's git repo.
func InRepoRulesDir(workspacePath string) string {
	return filepath.Join(workspacePath, ".texcode", "rules")
}

// InRepoSkillsDir returns the in-repo skills directory (<project>/.texcode/skills/).
func InRepoSkillsDir(workspacePath string) string {
	return filepath.Join(workspacePath, ".texcode", "skills")
}

// EnsureProjectDirs creates all the per-project subdirectories if they don't exist.
func EnsureProjectDirs(workspacePath string) error {
	dirs := []string{
		ProjectDir(workspacePath),
		ProjectTranscriptsDir(workspacePath),
		ProjectTerminalsDir(workspacePath),
		ProjectAssetsDir(workspacePath),
		ProjectToolsDir(workspacePath),
		ProjectCanvasesDir(workspacePath),
		ProjectUploadsDir(workspacePath),
		ProjectMCPDir(workspacePath),
	}
	for _, d := range dirs {
		if err := os.MkdirAll(d, 0755); err != nil {
			return err
		}
	}
	return nil
}

// EnsureGlobalDirs creates the top-level ~/.texcode structure.
func EnsureGlobalDirs() error {
	dirs := []string{
		TexCodeHome(),
		GlobalSkillsDir(),
		GlobalRulesDir(),
		GlobalAgentsDir(),
		PlansDir(),
		ProjectsDir(),
	}
	for _, d := range dirs {
		if err := os.MkdirAll(d, 0755); err != nil {
			return err
		}
	}
	return nil
}
