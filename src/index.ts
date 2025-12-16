#!/usr/bin/env bun

/* agent-frontmatter:start
AGENT: Preview Server
PURPOSE: Unified CLI and fullstack server for JSONL preview
USAGE: preview <file.jsonl> [--port 3000] [--dev]
EXPORTS: Bun.serve routes
FEATURES:
  - CLI argument parsing
  - Bun's automatic bundling via routes
  - API endpoints for JSONL data
  - HMR in development mode
  - Auto browser opening
SEARCHABLE: server, cli, main, fullstack
agent-frontmatter:end */

import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { serve } from "bun";
import indexHtml from "./index.html";
import { getMetadata, readLines } from "./parser";

// Parse CLI arguments
const { values, positionals } = parseArgs({
  args: Bun.argv.slice(2),
  options: {
    port: { type: "string", short: "p", default: "3000" },
    dev: { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
  allowPositionals: true,
});

// Show help
if (values.help) {
  console.log("@xystack/preview - Preview JSONL files in your browser\n");
  console.log("Usage: preview <file.jsonl> [options]\n");
  console.log("Options:");
  console.log("  -p, --port <number>  Server port (default: 3000)");
  console.log("  --dev                Enable development mode with HMR");
  console.log("  -h, --help           Show this help message\n");
  console.log("Examples:");
  console.log("  preview data.jsonl");
  console.log("  preview logs.jsonl --port 8080");
  console.log("  preview data.jsonl --dev");
  process.exit(0);
}

const filePath = positionals[0];
if (!filePath) {
  console.error("Error: Missing required argument <file.jsonl>\n");
  console.error("Usage: preview <file.jsonl> [options]");
  console.error("Run 'preview --help' for more information.");
  process.exit(1);
}

const absolutePath = resolve(process.cwd(), filePath);
const isDev = values.dev || false;
const port = Number(values.port);

// Start fullstack server
const server = serve({
  port,

  // Development mode configuration
  development: isDev
    ? {
        hmr: true, // Hot module reloading
        console: true, // Echo browser console to terminal
      }
    : false,

  routes: {
    // Frontend route: Bun auto-bundles HTML and all dependencies
    "/": indexHtml,

    // API routes
    "/api/metadata": {
      async GET() {
        try {
          const meta = await getMetadata(absolutePath);
          return Response.json(meta);
        } catch (error) {
          return Response.json(
            {
              error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
          );
        }
      },
    },

    "/api/lines": {
      async GET(req) {
        try {
          const url = new URL(req.url);
          const offset = Number(url.searchParams.get("offset") || 0);
          const limit = Number(url.searchParams.get("limit") || 50);
          const lines = await readLines(absolutePath, offset, limit);
          return Response.json(lines);
        } catch (error) {
          return Response.json(
            {
              error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
          );
        }
      },
    },

    "/api/line/:index": {
      async GET(req) {
        try {
          const index = Number(req.params.index);
          const result = await readLines(absolutePath, index, 1);
          return Response.json(result.lines[0] || null);
        } catch (error) {
          return Response.json(
            {
              error: error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});

console.log("🚀 JSONL Preview Server");
console.log(`   File: ${absolutePath}`);
console.log(`   URL:  http://localhost:${server.port}`);
console.log(`   Mode: ${isDev ? "Development (HMR enabled)" : "Production"}`);
console.log("\nPress Ctrl+C to stop the server");

// Auto-open browser in production mode
if (!isDev) {
  const cmd =
    process.platform === "darwin"
      ? "open"
      : process.platform === "win32"
        ? "start"
        : "xdg-open";

  try {
    Bun.spawn([cmd, `http://localhost:${server.port}`]);
  } catch (_error) {
    console.log(
      "\nCould not auto-open browser. Please visit the URL above manually.",
    );
  }
}
