# Warehouse

Warehouse is a local personal data warehouse for your Mac that lets AI clients query your data over MCP without handing over the keys to everything. You choose which sources to sync and which ones AI can read. Access is off by default, and every query is logged locally.

This MIT-licensed repository holds the Homebrew Cask, plugin manifests for Claude Code, Claude Desktop and Cursor, and small launcher shims. The signed, notarised macOS app (`Warehouse.app`) is distributed separately.

## Quick start

Requirements: macOS 12 (Monterey) or later, and a local MCP client (Claude Code, Claude Desktop or Cursor).

1. **Install Warehouse**

   With Homebrew (installs `Warehouse.app` and links the `warehouse` CLI):

   ```sh
   brew tap portfoliolevel/warehouse-plugin https://github.com/portfoliolevel/warehouse-plugin
   brew install --cask warehouse
   ```

   Or download the [Warehouse 0.1.13 DMG](https://storage.googleapis.com/warehouse-releases-7f3k9q/Warehouse-0.1.13-20261212204125.dmg) directly and drag `Warehouse.app` into Applications. Sparkle handles app updates from there.

2. **Sync a source and turn on AI access**

   Open Warehouse, connect and sync at least one source, then explicitly enable that source for AI. Installing the app does not expose any data on its own.

3. **Connect your AI client**

   Pick your client below, restart it if needed, and ask it to search an enabled source.

## Connect an AI client

### Claude Code

```text
/plugin marketplace add portfoliolevel/warehouse-plugin
/plugin install warehouse@warehouse-plugins
```

Restart Claude Code if needed and approve the local MCP connection.

To register the shim manually from a local clone instead:

```sh
claude mcp add --transport stdio warehouse -- /absolute/path/to/warehouse-plugin/scripts/warehouse-mcp
```

### Claude Desktop

Build a local `.mcpb` bundle (requires Node.js/npm):

```sh
./mcpb/build.sh /absolute/path/to/output
```

Double-click the generated `warehouse.mcpb`, or add it in Claude Desktop's extension settings.

Or add this entry to `~/Library/Application Support/Claude/claude_desktop_config.json` (using your checkout path) and restart Claude Desktop:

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

### Cursor

Clone this repository into `~/.cursor/plugins/local/warehouse`, reload Cursor, and enable the `warehouse` MCP server when prompted.

Or add the JSON block from the Claude Desktop section above into `~/.cursor/mcp.json` (or your project's `.cursor/mcp.json`) and refresh MCP servers in Cursor settings.

## Available MCP tools

All four tools are read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`):

| Tool | What it does |
| --- | --- |
| `search` | Search permitted stored content |
| `browse` | Browse supported views of permitted data |
| `get_full_content` | Fetch a full stored record by type and ID, subject to permissions |
| `stats` | Check source counts, sync times, freshness and permission status |

## Privacy and security

- **Default-deny:** AI clients only see sources you explicitly enable in Warehouse.
- **Local audit trail:** Every tool call is recorded in `~/.warehouse/audit.db`. If the audit write fails, the call is refused.
- **Local stdio transport:** The MCP server runs locally and never sends your data anywhere on its own. Your AI client receives the query results and handles them under its own settings and policies.
- **Network calls:** Syncing contacts the sources you connect. App updates check the [Sparkle appcast](https://storage.googleapis.com/warehouse-releases-7f3k9q/appcast.xml) on Google Cloud Storage.
- **Uninstall note:** The Homebrew Cask has no `zap` stanza, so uninstalling keeps your data in `~/.warehouse` intact.

## Troubleshooting

- **Empty results:** Make sure you've synced at least one source and turned on AI access for it in Warehouse.
- **`Warehouse is not installed`:** Install the app with Homebrew or the DMG above, then restart your AI client.
- **Custom binary location:** The launchers check `WAREHOUSE_BIN`, `/Applications/Warehouse.app/Contents/Helpers/warehouse`, `~/Applications/Warehouse.app/Contents/Helpers/warehouse`, `/opt/homebrew/bin/warehouse`, `/usr/local/bin/warehouse`, `~/.local/bin/warehouse`, `~/bin/warehouse`, and `PATH` in that order. Set `WAREHOUSE_BIN` in your MCP server's `env` if you keep the binary elsewhere.

## Development

```sh
node --test tests/*.test.js
sh -n scripts/warehouse-mcp mcpb/build.sh
ruby -c Casks/warehouse.rb
claude plugin validate --strict .
./mcpb/build.sh /absolute/output/path
```

## License

MIT. See [LICENSE](LICENSE).
