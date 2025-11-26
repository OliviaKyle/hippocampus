# Limitless Pendant MCP Server

This MCP server integrates your Limitless AI Pendant with Claude Desktop, allowing Claude to search and analyze your Pendant recordings directly.

## Setup Instructions

### 1. Get Your Limitless API Key

1. Go to https://www.limitless.ai/developers
2. Sign in with your Limitless account
3. Generate an API key
4. Save it securely - you'll need it for configuration

### 2. Configure Claude Desktop

You need to add this MCP server to your Claude Desktop configuration file.

**Location of config file:**
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux:** `~/.config/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

**Add this to your config file:**

```json
{
  "mcpServers": {
    "limitless-pendant": {
      "command": "node",
      "args": ["/home/olivia/source/pendant/index.js"],
      "env": {
        "LIMITLESS_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

**Important:** Replace `your-api-key-here` with your actual Limitless API key.

If you already have other MCP servers configured, add the `limitless-pendant` entry to your existing `mcpServers` object.

### 3. Restart Claude Desktop

After saving the config file, completely quit and restart Claude Desktop for the changes to take effect.

## Available Tools

Once configured, Claude will have access to these tools:

- **search_lifelogs** - Search your Pendant recordings by keywords, date range, or semantic meaning
- **get_lifelog** - Get detailed information about a specific recording
- **list_chats** - List your AI chat conversations
- **get_chat** - Get details about a specific chat

## Usage Examples

After setup, you can ask Claude things like:

- "What did I discuss in my meetings yesterday?"
- "Search my pendant recordings for conversations about project deadlines"
- "What did I talk about last Tuesday?"
- "Find all mentions of [topic] in my recordings"

## Troubleshooting

- **Server not showing up:** Make sure you've restarted Claude Desktop completely
- **Authentication errors:** Verify your API key is correct in the config file
- **Path errors:** Make sure the path to index.js is correct for your system

## Rate Limits

The Limitless API has a rate limit of 180 requests per minute.
