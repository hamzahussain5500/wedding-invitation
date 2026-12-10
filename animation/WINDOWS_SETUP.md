# Robotics Shorts Production Kit: Windows Setup

The Windows version of the setup in `VIDEO_PIPELINE.md`, starting from a clean Windows 10/11 install.

> Written December 2026 from the official docs for each tool. **None of it has been tested on a real Windows machine.** Run one step at a time and do each step's **Check** before you go on. When a command fails, compare it with the tool's current README; these tools change often.

This file replaces **sections 3, 4, 5, 7 (commands only) and 16** of `VIDEO_PIPELINE.md`. The story, picture, sound, platform, analytics and policy sections (1, 2, 6, 8–15, 17–19) work the same on Windows, so keep using them from that file.

---

## 0. What runs where

Isolation is set up in three layers, so nothing in this project clashes with other software on the PC:

| Layer | What goes there | Why |
|---|---|---|
| **System (winget)** | Git, Claude Code, Pixi, uv, Blender, eSpeak NG, MiKTeX (optional) | GUI apps and tools that MCP servers launch on their own |
| **Pixi environment** (`robotics-shorts\.pixi\`) | Python 3.12, Node.js ≥ 22.19, FFmpeg, Manim | The project's toolchain, pinned in `pixi.toml` and `pixi.lock` |
| **uv virtual env** (`tools\manim-skill\.venv\`) | manim-skill's Python packages, including Kokoro TTS | manim-skill manages its own dependencies |

**Main rule:** start Claude Code from inside the Pixi environment (`pixi shell`, then `claude`). That puts Node and FFmpeg on PATH for HyperFrames without installing them system-wide.

---

## 1. Base Windows preparation

Open **Windows Terminal** (it ships with Windows 11; on Windows 10, run `winget install Microsoft.WindowsTerminal`). Use a **PowerShell** tab. You don't need Administrator unless a step says so.

```powershell
# 1. Update winget's sources
winget source update

# 2. Allow locally created scripts to run (npx.ps1 and pixi's activation need this)
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned

# 3. Turn on long paths (node_modules and Blender add-ons create deep paths). Run in an ADMIN PowerShell:
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" `
  -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force
```

Also:

- Install your **GPU driver** from NVIDIA, AMD or Intel. The one Windows Update installs is often old, and Blender's EEVEE and Cycles renderers depend on the driver.
- **Keep the project out of OneDrive.** On a fresh Windows install, `Documents` and `Desktop` are often synced to OneDrive, and syncing thousands of rendered PNG frames causes locks and conflicts. Use `C:\Users\<you>\robotics-shorts` (that is, `$HOME\robotics-shorts`).

**Check:** `winget --version` prints a version.

---

## 2. System tools (winget)

Close and reopen the terminal after this block so PATH updates.

```powershell
# Git (includes Git Bash and Git LFS; Claude Code uses Git Bash for its Bash tool)
winget install --id Git.Git -e

# Pixi (the environment manager)
winget install --id prefix-dev.pixi -e

# uv (MCP servers and manim-skill use it)
winget install --id astral-sh.uv -e

# eSpeak NG (Kokoro and HyperFrames use it to pronounce some text)
winget install --id eSpeak-NG.eSpeak-NG -e

# Blender (5.1 or newer is needed for the official MCP add-on)
winget install --id BlenderFoundation.Blender -e
```

Then:

```powershell
git config --global core.longpaths true
git lfs install            # needed by `npx skills add heygen-com/hyperframes`
```

**Optional, only for `MathTex` equations in Manim** (large download):

```powershell
winget install --id MiKTeX.MiKTeX -e
# Open MiKTeX Console once → Settings → "Always install missing packages on-the-fly"
```

**Check** (in a new terminal):

```powershell
git --version; pixi --version; uv --version; blender --version
& "C:\Program Files\eSpeak NG\espeak-ng.exe" --version
```

If `blender` isn't found, that's fine as long as Blender opens from the Start menu. The MCP add-on runs inside Blender, so it doesn't need `blender` on PATH.

---

## 3. Claude Code

```powershell
irm https://claude.ai/install.ps1 | iex
```

Close and reopen the terminal, then run:

```powershell
claude --version
claude          # first run: sign in with your Claude account (Pro/Max/Team/Enterprise)
```

Notes for native Windows:

- With Git for Windows installed, Claude Code uses Git Bash for shell commands. If it can't find Git Bash, set `CLAUDE_CODE_GIT_BASH_PATH` to `C:\Program Files\Git\bin\bash.exe`.
- Native Windows has **no sandbox for commands Claude runs**. That makes the Blender MCP warning in section 6 more important. If you want sandboxing, run the whole pipeline in WSL 2 instead and follow the Linux guide there. Blender would still run on Windows, with the bridge connecting over port 9876.

---

## 4. Project folder and Pixi environment

```powershell
mkdir $HOME\robotics-shorts
cd $HOME\robotics-shorts

pixi init                                   # creates pixi.toml
pixi add "python=3.12" "nodejs>=22.19" ffmpeg manim
```

Copy `VIDEO_PIPELINE.md` and this file into the folder.

Your `pixi.toml` should look roughly like this. Newer Pixi versions write `[workspace]`; older ones write `[project]`.

```toml
[workspace]
name = "robotics-shorts"
channels = ["conda-forge"]
platforms = ["win-64"]

[dependencies]
python = "3.12.*"
nodejs = ">=22.19"
ffmpeg = "*"
manim = "*"

[tasks]
claude = "claude"
preview = { cmd = "npx hyperframes preview", cwd = "comp" }
```

Add the tasks with `pixi task add claude claude`, or edit the file by hand.

**How to work every day:**

```powershell
cd $HOME\robotics-shorts
pixi shell        # activates the environment in this terminal
claude            # Claude Code now sees node, npx, ffmpeg, manim, python
```

**Check** (inside `pixi shell`):

```powershell
node -v           # v22.19 or newer
ffmpeg -version
manim --version
python -c "import manim; print(manim.__version__)"
```

Commit `pixi.toml` and `pixi.lock` if you use git. Don't commit the `.pixi\` folder; `pixi init` adds it to `.gitignore`.

---

## 5. Folder layout

This is the same tree as section 5 of `VIDEO_PIPELINE.md`. To create it in PowerShell from `$HOME\robotics-shorts`:

```powershell
$dirs = "brand\fonts","characters\robot","sfx-library","music","manim-sessions","analytics",
        "episodes\ep01-pid\audio","episodes\ep01-pid\blender\renders","episodes\ep01-pid\manim\renders",
        "episodes\ep01-pid\comp","episodes\ep01-pid\renders","episodes\ep01-pid\qc"
$dirs | ForEach-Object { New-Item -ItemType Directory -Force $_ | Out-Null }
"# Sound effect licences`n" | Set-Content sfx-library\LICENSES.md
"# Music licences`n"        | Set-Content music\LICENSES.md
"episode,version,hook_type,length_s,views,retention_3s,retention_5s,avg_watch_s,completion_pct,shares_per_view,skip_rate,notes" |
  Set-Content analytics\results.csv
```

Copy the CLAUDE.md template from section 6 of `VIDEO_PIPELINE.md` into `CLAUDE.md`, then **add this block** to it:

```markdown
## Windows environment
- OS is native Windows. Claude Code was started inside `pixi shell`; node, npx, ffmpeg, manim and python come from the Pixi env.
- Prefer PowerShell syntax in instructions to me. Use forward slashes or quoted paths in scripts.
- Never install packages globally (no `npm -g`, no `pip install` outside an env). Add project deps with `pixi add`.
- Blender runs as a separate Windows app; it must be open with the MCP bridge started before using Blender tools.
```

---

## 6. Install and configure the pipeline tools

Do these **inside `pixi shell`** in `$HOME\robotics-shorts`.

### 6.1 HyperFrames (required)

```powershell
claude plugin marketplace add heygen-com/hyperframes
claude plugin install hyperframes@hyperframes
```

Smoke test (the first render downloads a headless Chrome, which takes a while):

```powershell
cd $HOME\robotics-shorts
npx hyperframes init _hf-test
cd _hf-test
npx hyperframes render
cd ..
```

**Check:** an MP4 appears in `_hf-test`. Delete the folder afterwards. As in the Linux guide, tell Claude to use **local tools only** (Kokoro, Whisper) and no HeyGen cloud services.

### 6.2 manim-skill (required)

```powershell
mkdir $HOME\tools -Force | Out-Null
cd $HOME\tools
git clone https://github.com/Yusuke710/manim-skill
cd manim-skill
uv sync                          # creates manim-skill\.venv with Manim + Kokoro
```

Windows has no `ln -s` for this step. Use a **directory junction** instead, which doesn't need Administrator:

```powershell
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
New-Item -ItemType Junction -Path "$HOME\.claude\skills\manim-skill" `
         -Target "$HOME\tools\manim-skill\skills\manim-skill"
```

Set the output folder. This replaces the `~/.bashrc` line from the Linux guide:

```powershell
[Environment]::SetEnvironmentVariable("MANIM_SKILL_HOME", "$HOME\robotics-shorts\manim-sessions", "User")
```

Open a new terminal for the variable to take effect.

The manim-skill README only covers macOS, where it installs cairo with Homebrew. On Windows, the pip wheels for `pycairo` and `manimpango` ship their own binaries, so `uv sync` should work without a separate cairo install. If it fails with a cairo or pango build error, see section 8.

**Check:**

```powershell
cd $HOME\tools\manim-skill
uv run python -c "import manim, kokoro; print('ok')"
```

### 6.3 Blender with the official Blender Lab MCP server (required)

```powershell
cd $HOME\tools
git clone https://projects.blender.org/lab/blender_mcp.git
claude mcp add --transport stdio --scope user blender -- `
  uv --directory "$HOME\tools\blender_mcp\mcp" run blender-mcp
```

PowerShell expands `$HOME` before Claude saves the command, so the stored path is absolute, which is what you want. Confirm the folder layout (`blender_mcp\mcp`) against the repo, because it may have changed.

Then, in Blender:

1. Go to https://www.blender.org/lab/mcp-server/ and drag the install link into the Blender window **twice**: the first time adds the Blender Lab repository, the second installs the add-on. Or download it and use *Install from Disk*.
2. Edit → Preferences → System → turn on **Allow Online Access**.
3. Edit → Preferences → Add-ons → **MCP** → **Start MCP Bridge Server** (port 9876).
4. If Windows Firewall asks, allow **Private networks only**. The bridge only needs localhost.

**Older-Blender alternative** (use only one Blender server, never both):

```powershell
claude mcp add blender -- uvx mcp-for-blender
uvx mcp-for-blender install-addon
```

> ⚠️ The Blender MCP server runs AI-written Python with full access to your user account, and native Windows has no sandbox. Keep personal files out of reach, work on duplicated `.blend` files, and consider a separate Windows user account just for this project.

### 6.4 Optional apps

Install them with winget. Package IDs change, so confirm each one with `winget search <name>` first.

```powershell
winget install --id KDE.Krita -e
winget install --id Audacity.Audacity -e
winget install --id KDE.Kdenlive -e
```

Use the regular installers, not portable or Microsoft Store builds: those can hide the config files and pipes that the MCP bridges rely on. This is the Windows counterpart of the Linux guide's Flatpak warning.

```powershell
# Krita (close Krita first)
uvx krita-mcp install
claude mcp add krita -- uvx krita-mcp

# Audacity: first set Edit → Preferences → Modules → mod-script-pipe = Enabled, then restart Audacity
claude mcp add audacity -- uvx --from git+https://github.com/tachyonshuggy/audacity-mcp audacity-mcp

# Kdenlive (experimental). It renders with melt, which ships inside Kdenlive's install folder
# (usually C:\Program Files\kdenlive\bin\melt.exe). Add that folder to PATH if the server can't find melt.
claude mcp add kdenlive -- uvx --from git+https://github.com/kikoperex/kdenlive-mcp kdenlive-mcp

# SFXMint free CC0 sound effects (needs npx, so start Claude from pixi shell)
claude mcp add sfxmint -- npx -y sfxmint mcp
```

Each of these community servers was written with Linux or macOS in mind. Expect some to fail on Windows, and read each repo's issues before relying on it.

### 6.5 Check everything

Open Blender and start the bridge, then:

```powershell
cd $HOME\robotics-shorts
pixi shell
claude mcp list        # blender (and any optional servers) should say connected
claude
```

Inside Claude Code, `/mcp` shows server status and `/plugin` should list hyperframes. Then ask: *"Read VIDEO_PIPELINE.md, WINDOWS_SETUP.md and CLAUDE.md, then confirm you can reach Blender, HyperFrames and manim-skill, and report anything that fails."*

---

## 7. Pipeline commands in PowerShell

The steps are the same as section 7 of `VIDEO_PIPELINE.md`. Only the shell syntax changes.

**Step 7: PNG sequence to transparent WebM**

```powershell
ffmpeg -framerate 30 -i blender/renders/shot03/%04d.png `
  -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 30 blender/renders/shot03.webm
```

**Step 8: transparent Manim render (manual)**

```powershell
manim -qh --transparent --format=webm scenes.py Shot05
```

**Step 11: QC frames and loudness**

```powershell
foreach ($t in 0,1,2,5) {
  ffmpeg -y -ss $t -i renders/v2.mp4 -frames:v 1 "qc/t$t.png"
}
ffmpeg -i renders/v2.mp4 -af loudnorm=I=-14:TP=-1:LRA=11 -c:v copy -c:a aac -ar 48000 renders/final.mp4
```

Line continuation in PowerShell is a backtick (`` ` ``), not `\`. The final command adds `-c:a aac -ar 48000`: `loudnorm` re-encodes the audio, and those flags keep it at the AAC 48 kHz that CLAUDE.md specifies.

---

## 8. Windows troubleshooting

| Problem | Fix |
|---|---|
| `node`, `npx` or `ffmpeg` not found inside Claude | You started `claude` outside the Pixi env. Run `pixi shell` first, or `pixi run claude` |
| `npx.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (section 1) |
| A command isn't found right after a winget install | Close and reopen the terminal so PATH refreshes |
| `git-lfs filter-process: command not found` | Run `git lfs install`; reinstall Git for Windows if LFS is missing |
| Blender server shows failed in `claude mcp list` | Open Blender and start the bridge first, then restart Claude Code. Make sure only one Blender MCP server is configured |
| Bridge won't connect | Check Windows Firewall allows Blender on private networks, and that nothing else is using port 9876 (`netstat -ano \| findstr 9876`) |
| Kokoro or phonemizer can't find espeak | Set two user environment variables: `PHONEMIZER_ESPEAK_LIBRARY` = `C:\Program Files\eSpeak NG\libespeak-ng.dll` and `PHONEMIZER_ESPEAK_PATH` = `C:\Program Files\eSpeak NG`. Reopen the terminal |
| `uv sync` fails building pycairo or manimpango | Install the Visual Studio Build Tools (`winget install Microsoft.VisualStudio.2022.BuildTools`, with the C++ workload), or pin Python 3.12 for manim-skill with `uv python pin 3.12` so prebuilt wheels match |
| MiKTeX LaTeX errors in Manim | Open MiKTeX Console, update, and enable on-the-fly package installs, or avoid `MathTex` |
| Renders are very slow or files are locked | The folder is under OneDrive, or Defender is scanning every frame. Move the project out of OneDrive. A Defender exclusion for the renders folder is optional; weigh the security trade-off |
| `rm`, `ln` or `export` fail in instructions | Those are Linux commands. Ask Claude for PowerShell equivalents (CLAUDE.md asks for this already) |
| Paths with spaces break a command | Quote them, and keep the project path free of spaces |
| Transparent video shows black | Re-encode to VP9 with `yuva420p` (section 7) and test in `npx hyperframes preview`. Windows' built-in Photos app doesn't show alpha, so use a browser to check |

---

## 9. First-day checklist

| # | Task | Done when |
|---|---|---|
| 1 | Sections 1–3: base prep, winget tools, Claude Code | All the checks print versions |
| 2 | Section 4: Pixi env | `node -v`, `ffmpeg -version` and `manim --version` work inside `pixi shell` |
| 3 | Section 5: folders and CLAUDE.md | The tree exists and CLAUDE.md includes the Windows block |
| 4 | Section 6.1: HyperFrames | The test MP4 renders |
| 5 | Section 6.2: manim-skill | `import manim, kokoro` prints ok |
| 6 | Section 6.3: Blender MCP | `claude mcp list` shows blender connected |
| 7 | First prompt | *"Using local Kokoro, read 'Hello, I am the robot.' into _test.wav, then transcribe it with local Whisper."* |

After that, continue with Day 2 onward of section 17 in `VIDEO_PIPELINE.md`.

---

## 10. References

- Claude Code setup (Windows): https://code.claude.com/docs/en/setup
- Pixi installation: https://pixi.prefix.dev/latest/installation/
- HyperFrames: https://github.com/heygen-com/hyperframes · https://hyperframes.heygen.com/quickstart
- manim-skill: https://github.com/Yusuke710/manim-skill
- Blender Lab MCP server: https://www.blender.org/lab/mcp-server/
- MCP for Blender (older-Blender alternative): https://github.com/ahujasid/blender-mcp
- eSpeak NG releases: https://github.com/espeak-ng/espeak-ng/releases
