# 25. Figma Context MCP (Framelink)

> MCP server giving AI coding tools trimmed Figma layout and style data for design-to-code.

| Field | Value |
|---|---|
| Category | Design Import & Screen Capture |
| Repository | <https://github.com/GLips/Figma-Context-MCP> |
| Documentation | <https://www.framelink.ai/docs/quickstart> |
| License | MIT |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
Node.js (repo has an .nvmrc; version not shown on page). Figma personal access token.

## Install
```bash
Configure as an MCP server (below). Requires a Figma personal access token.
```

## Basic usage
```json
{
  "mcpServers": {
    "Framelink MCP for Figma": {
      "command": "npx",
      "args": ["-y", "figma-developer-mcp", "--figma-api-key=YOUR-KEY", "--stdio"]
    }
  }
}

# Or set FIGMA_API_KEY in the environment instead of putting the key in the file.
```

## Notes
SECRETS: never commit the token. Prefer the FIGMA_API_KEY environment variable. Windows uses command `cmd` with args `/c npx -y figma-developer-mcp ...`.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
