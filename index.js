#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const API_KEY = process.env.LIMITLESS_API_KEY;
const API_BASE_URL = "https://api.limitless.ai/v1";

if (!API_KEY) {
  console.error("Error: LIMITLESS_API_KEY environment variable is required");
  process.exit(1);
}

// Helper function to make API requests
async function limitlessRequest(endpoint, params = {}) {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.append(key, value);
    }
  });

  const response = await fetch(url.toString(), {
    headers: {
      "X-API-Key": API_KEY,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Limitless API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Create MCP server
const server = new Server(
  {
    name: "limitless-pendant",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "search_lifelogs",
        description: "Search your Limitless Pendant lifelogs (transcriptions and recordings). You can search by keywords, date ranges, or semantic meaning.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search query - can be keywords or natural language",
            },
            start_date: {
              type: "string",
              description: "Start date in ISO format (e.g., 2024-01-01T00:00:00Z)",
            },
            end_date: {
              type: "string",
              description: "End date in ISO format (e.g., 2024-12-31T23:59:59Z)",
            },
            limit: {
              type: "number",
              description: "Maximum number of results to return (default: 10)",
            },
          },
        },
      },
      {
        name: "get_lifelog",
        description: "Get detailed information about a specific lifelog entry by its ID",
        inputSchema: {
          type: "object",
          properties: {
            log_id: {
              type: "string",
              description: "The ID of the lifelog entry",
            },
          },
          required: ["log_id"],
        },
      },
      {
        name: "list_chats",
        description: "List your AI chat conversations from Limitless",
        inputSchema: {
          type: "object",
          properties: {
            limit: {
              type: "number",
              description: "Maximum number of chats to return (default: 10)",
            },
            offset: {
              type: "number",
              description: "Number of chats to skip (for pagination)",
            },
          },
        },
      },
      {
        name: "get_chat",
        description: "Get detailed information about a specific chat conversation",
        inputSchema: {
          type: "object",
          properties: {
            chat_id: {
              type: "string",
              description: "The ID of the chat conversation",
            },
          },
          required: ["chat_id"],
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "search_lifelogs": {
        const params = {
          q: args.query,
          start_date: args.start_date,
          end_date: args.end_date,
          limit: args.limit || 10,
        };
        const result = await limitlessRequest("/lifelogs", params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_lifelog": {
        const result = await limitlessRequest(`/lifelogs/${args.log_id}`);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "list_chats": {
        const params = {
          limit: args.limit || 10,
          offset: args.offset || 0,
        };
        const result = await limitlessRequest("/chats", params);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case "get_chat": {
        const result = await limitlessRequest(`/chats/${args.chat_id}`);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Limitless Pendant MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
