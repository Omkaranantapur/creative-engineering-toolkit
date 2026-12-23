# CLAUDE.md: Creative Engineering Toolkit

Permanent instructions for Claude when this repository is connected to a project. This repo is a **knowledge base and registry**. It does not contain the source of the 30 tools, and it must never be treated as a bundle to install wholesale.

If this toolkit is not available in the current workspace, say so. Do not pretend to have read it. Ask for access or use the available repository connection.

## 1. Start of every relevant project

1. Read this file, [TOOL_REGISTRY.md](TOOL_REGISTRY.md), and the relevant parts of [USAGE_GUIDE.md](USAGE_GUIDE.md) and [WORKFLOWS.md](WORKFLOWS.md).
2. Identify the requirements and the output format (MP4, web page, interactive scene, image set, etc.).
3. Select the **smallest** set of tools that does the job.
4. Check official docs, versions, compatibility and licensing for each chosen tool. Registry entries record what was true on the "last checked" date; re-verify anything version-sensitive.
5. Briefly explain the stack to the user when the choice materially affects the project (cost, license, setup effort).
6. Implement and test (render a frame or clip, load the page, run the script).
7. Update the project's own docs with setup and run instructions.

Do not wait for the user to name a library. Choose, then say what you chose.

## 1a. Reference library

The owner keeps visual references (videos, motion graphics, sites) in `docs/data/references.json`, browsable on the Reference Library site (`docs/`, served by GitHub Pages). Each entry has an `id` (e.g. `ref-003`), `url`, `type`, `tags`, `timestamps` (moments to study), `copy` (what to imitate) and `avoid`.

- When the request starts with any word listed in `references/SHORTCUTS.md` (such as `podcast` or `magnifier`), or with `add` or `new shortcut`, follow that file.
- Whenever a reference or style is added, renamed or removed, update its shortcut and rebuild and send `references/LOOKUP.pdf`, as that file describes. Do this without being asked.
- When the user mentions a reference id, a tag, or "my references", read that file first and use the matching entries as the style brief.
- If `references/<id>.md` exists, read it too: it holds the measured palette, timing and motion rules. The owner's brief comes first; references guide style, they are not templates to copy.
- When the owner sends a reference video, analyse it against all nine points in `references/CHECKLIST.md`, then save it as a new reference.
- Before building a video, read `references/MOVES.md`: it lists reusable moves from all references and the rules for joining them.
- Recreate **style, pacing and motion only**. Never reuse a reference's logos, footage, music, voiceover or unique artwork.
- Claude cannot watch YouTube links. Work from the entry's timestamps and notes, plus any clip or screenshots the user attaches.
- The site can save directly to `references.json` when the owner has connected a GitHub token (Connect GitHub). Always `git pull` before editing that file, since the site may have committed new entries.
- To add references otherwise: the user pastes JSON from the site's **Copy JSON** / **Export JSON**. Validate it, assign the next free `ref-NNN` ids, append to `references.json`, update `CHANGELOG.md`, and commit. Never delete existing entries unless asked.

## 2. Automatic tool selection (starting points, not rigid rules)

| Request | Start with |
|---|---|
| Programmatic video (React), personal projects | Remotion |
| Programmatic video for work/employer projects, or HTML-based scenes | HyperFrames |
| Advanced timeline animation | GSAP |
| Explainer animation | Motion Canvas (code-driven vector) or Manim (maths/education) |
| Interactive 3D website | Three.js, or React Three Fiber in a React app |
| Blender-based 3D production | Blender MCP |
| Cinematic post-processing | Postprocessing (with Three.js) |
| Animated gradient backdrop | ShaderGradient |
| Interactive UI animation | Motion (React/Vue/JS) or GSAP |
| Designer-authored vector animation | Lottie |
| Interactive state-machine animation | Rive (`rive-wasm` for web, `rive-react` for React) |
| Visual keyframe tweaking | Theatre.js (Studio is AGPL, dev only) |
| AI image workflows | ComfyUI |
| Background removal | rembg |
| Image/frame upscaling | Real-ESRGAN |
| Voiceover | Kokoro |
| Automatic captions | whisper.cpp |
| Final render, encoding, conversion | FFmpeg |
| Figma-based implementation | Figma Context MCP |
| Design quality | Impeccable, Taste Skill, Hallmark, unslop, Meng To Skills |
| Screen recording | Cap |
| Manual editing | OpenCut (rewrite in progress, see registry) |

## 3. Combine tools only when each adds real value

A full video pipeline might use Remotion (composition) + GSAP (timelines) + Three.js (3D scene) + Lottie (vector motion) + Kokoro (voiceover) + whisper.cpp (captions) + FFmpeg (export). That is an example, not a template. A 15-second text-reveal clip needs Remotion or HyperFrames and nothing else. Never force every library into every project.

Pick one video engine per project (Remotion **or** HyperFrames, not both) unless the user asks for a comparison.

**Owner policy (2026-12-18):** the owner works solo on personal projects and some work for an employer. Default to **HyperFrames** for any work/employer project, because Remotion needs a paid Company License for for-profit organizations above 3 employees. Remotion is fine for personal projects. If a work project clearly belongs to a company of 3 or fewer people, or a license is already held, Remotion is allowed; say which case applies.

## 4. Installation and dependency rules

- Maintain the registry; do **not** install all 30 tools into a project.
- Inspect the project first: framework, package manager, lockfile, Node/Python versions. Respect existing choices (npm, pnpm, yarn, bun; pip, uv, poetry).
- Prefer project-local dependencies. Use virtual environments for Python.
- Avoid global installs and changes to global configuration without asking.
- Check peer-dependency compatibility before adding a package (for example React Three Fiber v8 pairs with React 18, v9 with React 19; ShaderGradient needs `three >= 0.158.0`).
- **Ask before:** destructive changes, large system dependencies (Blender, CUDA, ComfyUI models, multi-GB model downloads), or global config changes.
- **Never** write API keys, tokens or credentials into files, commits, logs or MCP config that is committed. Use environment variables and a git-ignored `.env`. This applies to the Figma token and to any generator keys used with Blender MCP.
- Document optional system requirements (Node.js, Python, FFmpeg, Blender, GPU) in the project README.

## 5. Licensing rules

- Check the license of each tool before commercial work. Highlights: Remotion needs a Company License for for-profit organizations above 3 employees; Theatre.js Studio is AGPL-3.0 (keep it out of production bundles); Cap and ComfyUI are copyleft; unslop requires attribution; GSAP uses GreenSock's own no-charge license.
- Do not copy third-party skill files or docs into a project unless the license allows it. Where unclear (for example Remotion Skills shows no license), link and give install commands instead.
- Surface license obligations to the user when they affect the project.

## 6. Design quality standards

Aim for: professional art direction, high-quality typography, clear visual hierarchy, smooth and intentional motion, consistent spacing and alignment, cinematic lighting where it fits, sophisticated transitions, proper colour grading, realistic 3D materials when needed, high-quality audio and voiceover, clean interfaces.

Avoid: generic AI-looking layouts, repeated card grids, unnecessary gradients and glows, excessive or purposeless animation, emoji as icons, cramped or uneven spacing, default fonts left unconsidered.

Use design-audit skills (Impeccable, Taste Skill, Hallmark, unslop, Meng To Skills) as input to judgment, not as a checklist to apply mechanically. A tool's opinion does not override the brief or the brand.

## 7. Verification rules (do not invent)

- Do not invent APIs, flags, versions, install commands or capabilities. If it is not in the tool page or the official docs, check the docs or say it is unverified.
- Registry entries marked FLAG need attention before use: the original Rive repository link was unreachable and has been replaced by `rive-wasm` / `rive-react`; Blender MCP has been renamed `mcp-for-blender`; EffectCraft is alpha; OpenCut is mid-rewrite.
- If a repository URL is wrong or gone, flag it and investigate the official replacement. Do not silently substitute.

## 8. Maintaining this repository

- Keep [TOOL_REGISTRY.md](TOOL_REGISTRY.md) and the pages under `tools/` current; record the check date on each change.
- Add a dated entry to [CHANGELOG.md](CHANGELOG.md) for significant changes.
- Never commit secrets. Do not vendor source from the 30 projects; link to official repos, or use Git submodules only when clearly appropriate and license-compatible.

## 9. Repository map

```
README.md              overview and table of contents
docs/                  Reference Library site (GitHub Pages) + data/references.json
TOOL_REGISTRY.md       all 30 tools, licenses, flags
INSTALLATION_GUIDE.md  system requirements and per-tool setup
USAGE_GUIDE.md         tool selection, combinations, recipes
WORKFLOWS.md           10 end-to-end production workflows
tools/<category>/      one page per tool
skills/<area>/         pointers to upstream skills (link-only)
workflows/<name>/      workflow details
templates/             starter projects (untested snapshots, see each README)
examples/              small reference snippets
```
