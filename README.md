# Warehouse plugin

Warehouse is a local personal data warehouse on your Mac, queried by AI clients over MCP. This MIT-licensed repository contains plugin manifests, small locator scripts, tests and a Homebrew Cask only. The Warehouse app itself is distributed separately as a signed, notarized macOS app; its source and binaries are not included here.

**Draft under review.** `main` contains only a license and stub until Paul reviews the open draft PR. The standard installation commands below apply after merge. No directory or marketplace submission has been made, and no `.mcpb` release download is published yet.

## Prerequisites

- macOS 12 (Monterey) or later, with Warehouse.app installed using the cask or [versioned DMG](https://storage.googleapis.com/warehouse-releases-7f3k9q/Warehouse-0.1.2-20261123102633.dmg).
- Open Warehouse, sync at least one source, and explicitly enable that source for AI. Access is default-deny; installation does not enable sources.
- A local MCP client: Claude Code, Claude Desktop chat, or Cursor IDE. These stdio configurations do not connect cloud clients.

The launchers also support Linux paths if you already have a compatible `warehouse` executable. This repo does not distribute a Linux app, and the Homebrew Cask is macOS-only. The MCPB platform list includes Linux for compatible hosts; this does not claim official Claude Desktop support on Linux.

## Install Warehouse with Homebrew

```sh
brew tap portfoliolevel/warehouse-plugin https://github.com/portfoliolevel/warehouse-plugin
brew install --cask warehouse
```

The cask installs Warehouse.app and links its bundled `warehouse` CLI. It pins version 0.1.2, build 20261123102633, with a SHA-256 checksum. Sparkle manages app updates. No `zap` stanza is provided: cache/preferences cleanup paths have not been verified, and `~/.warehouse` contains user data that must be retained.

## Claude Code

In Claude Code:

```text
/plugin marketplace add portfoliolevel/warehouse-plugin
/plugin install warehouse@warehouse-plugins
```

For draft testing, use `/plugin marketplace add portfoliolevel/warehouse-plugin#stage-a/initial-plugin` for the first command. The repo is both a marketplace and its single plugin (`source: "./"`). Restart Claude Code if needed, approve the local MCP connection, and ask it to search an enabled source.

Alternatively, clone this repo, check out the draft branch while under review, and register the shim directly (replace the path with your absolute checkout path):

```sh
claude mcp add --transport stdio warehouse -- /absolute/path/to/warehouse-plugin/scripts/warehouse-mcp
```

## Claude Desktop chat

For local review, build a bundle with Node.js/npm:

```sh
./mcpb/build.sh /absolute/path/to/output
```

Double-click the generated `warehouse.mcpb`, or add it through Claude Desktop's extension settings. The bundle includes only a Node launcher and metadata; Warehouse must be installed separately. Claude Desktop supplies the Node runtime on macOS. A public bundle download awaits review; the review build is kept outside this repository.

As a manual alternative, merge this server entry into `~/Library/Application Support/Claude/claude_desktop_config.json` and restart Claude Desktop. Replace the command with your absolute checkout path:

```json
{
  "mcpServers": {
    "warehouse": {
      "command": "/absolute/path/to/warehouse-plugin/scripts/warehouse-mcp",
      "args": []
    }
  }
}
```

## Cursor IDE

This is a Cursor plugin with `.cursor-plugin/plugin.json` and root `mcp.json`. For local review, clone/check out this branch into `~/.cursor/plugins/local/warehouse` and reload Cursor. Confirm the `warehouse` MCP server appears and enable it when prompted. The plugin uses Cursor's documented `${CURSOR_PLUGIN_ROOT}` expansion to call the shared shell shim. A live Cursor installation test is still required before submission.

Alternatively, merge the JSON entry from the Claude Desktop example into `~/.cursor/mcp.json` (or project `.cursor/mcp.json`), using your absolute shim path. Restart/refresh the MCP server in Cursor settings. No marketplace listing is available yet.

## Tools and privacy

The four Warehouse MCP tools are read-only:

| Tool | Purpose |
| --- | --- |
| `search` | Search permitted stored content. |
| `browse` | Browse supported views of permitted data. |
| `get_full_content` | Retrieve a complete stored record by type and id, subject to permissions. |
| `stats` | Inspect source counts, sync times, freshness and permission status. |

Each tool call is recorded in `~/.warehouse/audit.db` and is refused if the audit row cannot be written. Read-only refers to source data: the audit log is written. The stdio server runs locally and does not itself send your data anywhere. **The AI client you connect receives the query results**, and its own settings and policies govern subsequent processing. The launchers do not change Warehouse permissions or start a sync.

The app checks for updates using Sparkle against a [Google Cloud Storage appcast](https://storage.googleapis.com/warehouse-releases-7f3k9q/appcast.xml); downloading the app or updates contacts that host. Syncing sources contacts those sources. These are separate from local MCP queries. The Warehouse 0.1.2 desktop UI loads source logos from [Google's favicon service](https://www.google.com/s2/favicons), which tells Google the domains of the sources you've connected. Bundled local logos will ship in a release after 0.1.2. Tool annotations such as `readOnlyHint` arrive in a release after 0.1.2; the pinned 0.1.2 cask does not claim them.

## Troubleshooting

If the shell shim cannot find Warehouse, it prints `Warehouse is not installed. Install with: brew tap portfoliolevel/warehouse-plugin https://github.com/portfoliolevel/warehouse-plugin && brew install --cask warehouse — or download Warehouse.app …` to stderr and exits 1. The MCPB launcher instead keeps a tiny MCP connection alive, puts the full install message in initialization instructions, returns no tools, and returns the same message as an error for tool calls. After installing, restart the MCP connection.

Both launchers try, in order: `WAREHOUSE_BIN` if set, `/Applications/Warehouse.app/Contents/Helpers/warehouse`, `~/Applications/Warehouse.app/Contents/Helpers/warehouse`, `/opt/homebrew/bin/warehouse`, `/usr/local/bin/warehouse`, `~/.local/bin/warehouse`, `~/bin/warehouse`, then `warehouse` on `PATH`. The first executable file wins. GUI apps may have a different `PATH` from your terminal.

For a custom installation, set `WAREHOUSE_BIN` to the absolute executable path in the MCP client's server environment (`env` in manual config), or in the environment used to launch the client. A missing or non-executable override falls through to the normal locations. Empty results usually mean no source has been synced and enabled for AI; check that in Warehouse.

## Review and testing

Run `node --test tests/*.test.js`, `sh -n scripts/warehouse-mcp mcpb/build.sh`, `claude plugin validate --strict .`, and `./mcpb/build.sh /absolute/output/path`. On a machine with Ruby, run `ruby -c Casks/warehouse.rb`; a real macOS Homebrew install still needs review testing. No CI workflows are included: hosted runners are billing-blocked, and this public repo must not use private self-hosted runners.

Known submission gaps: no approved logo/icon or public privacy policy URL, and live macOS/client installation checks remain. The locator's execution of an external app may require directory policy review even when local manifest validation passes. No directory submissions, GitHub releases, remote MCP URLs, OAuth configuration, or tunnels are part of this draft. **Do not merge without Paul's review.**
