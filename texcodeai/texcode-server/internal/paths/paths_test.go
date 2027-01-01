package paths

import (
	"os"
	"path/filepath"
	"testing"
)

func TestWorkspaceSlug(t *testing.T) {
	tests := []struct {
		input string
		want  string
	}{
		{"/Users/bob/code/myapp", "Users-bob-code-myapp"},
		{"/home/alice/projects/web", "home-alice-projects-web"},
		{"/tmp/test", "tmp-test"},
	}

	for _, tt := range tests {
		got := WorkspaceSlug(tt.input)
		if got != tt.want {
			t.Errorf("WorkspaceSlug(%q) = %q, want %q", tt.input, got, tt.want)
		}
	}
}

func TestProjectDir(t *testing.T) {
	os.Setenv("TEXCODE_HOME", "/tmp/test-texcode-home")
	defer os.Unsetenv("TEXCODE_HOME")

	got := ProjectDir("/Users/bob/code/myapp")
	want := filepath.Join("/tmp/test-texcode-home", "projects", "Users-bob-code-myapp")
	if got != want {
		t.Errorf("ProjectDir = %q, want %q", got, want)
	}
}

func TestProjectMemoryMD(t *testing.T) {
	os.Setenv("TEXCODE_HOME", "/tmp/test-texcode-home")
	defer os.Unsetenv("TEXCODE_HOME")

	got := ProjectMemoryMD("/Users/bob/code/myapp")
	want := filepath.Join("/tmp/test-texcode-home", "projects", "Users-bob-code-myapp", "memory.md")
	if got != want {
		t.Errorf("ProjectMemoryMD = %q, want %q", got, want)
	}
}

func TestTexCodeHomeDefault(t *testing.T) {
	os.Unsetenv("TEXCODE_HOME")
	home, _ := os.UserHomeDir()
	got := TexCodeHome()
	want := filepath.Join(home, ".texcode")
	if got != want {
		t.Errorf("TexCodeHome() = %q, want %q", got, want)
	}
}

func TestTexCodeHomeOverride(t *testing.T) {
	os.Setenv("TEXCODE_HOME", "/custom/path")
	defer os.Unsetenv("TEXCODE_HOME")

	got := TexCodeHome()
	if got != "/custom/path" {
		t.Errorf("TexCodeHome() = %q, want /custom/path", got)
	}
}
