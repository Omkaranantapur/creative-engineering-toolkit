# 12. Blender MCP

> Lets an MCP-capable AI agent control Blender: objects, materials, renders, Python execution, asset import.

| Field | Value |
|---|---|
| Category | 3D & Visual Effects |
| Repository | <https://github.com/ahujasid/blender-mcp> |
| Documentation | <https://www.mcp-for-blender.com/> |
| License | GPL-3.0-or-later from v2.4.0 (MIT up to v2.3.4) |
| Verification | Verified exists. RENAME FLAG: README now points to `ahujasid/mcp-for-blender` and the package name `mcp-for-blender`. The listed URL still resolves, but treat the new name as canonical for installs. |
| Last checked | 2026-12-18 |

## License notes
Copyleft from v2.4.0. Usually fine for using the tool; check obligations if redistributing or modifying it.

## Requirements and compatibility
Blender 3.0+, Python 3.10+, uv (install with the official installer, not `pip install uv`).

## Install
```bash
uvx mcp-for-blender setup      # automatic, needs uv
claude mcp add blender uvx mcp-for-blender   # Claude Code
```

## Basic usage
```json
{
  "mcpServers": {
    "blender": { "command": "uvx", "args": ["mcp-for-blender"] }
  }
}

Then in Blender: Edit > Preferences > Add-ons > enable "Interface: MCP for Blender", press N in the 3D viewport, open its tab, click Start MCP Server.
```

## Notes
SECURITY: the addon socket has no authentication or encryption; keep it on localhost. `execute_blender_code` runs arbitrary Python: save work first. Optional `BLENDER_MCP_SAFE_MODE=1`. Anonymous usage telemetry is on by default unless `DISABLE_TELEMETRY=true`. Some generators need API keys; never commit them.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
