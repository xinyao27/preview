/* agent-frontmatter:start
AGENT: Preview Server
PURPOSE: Unified CLI and fullstack server for JSONL preview
USAGE: preview <file.jsonl> [--port 3000] [--dev]
EXPORTS: Node.js HTTP server with Vite middleware
FEATURES:
  - CLI argument parsing
  - Vite dev server middleware for HMR
  - API endpoints for JSONL data
  - Static file serving in production
  - Auto browser opening
SEARCHABLE: server, cli, main, fullstack
agent-frontmatter:end */

import { exec } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { getMetadata, readLines } from "./parser";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Parse CLI arguments
const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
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

function jsonResponse(
  data: unknown,
  status = 200,
): { body: string; status: number; headers: Record<string, string> } {
  return {
    body: JSON.stringify(data),
    status,
    headers: { "Content-Type": "application/json" },
  };
}

async function handleApiRequest(
  pathname: string,
  url: URL,
): Promise<{ body: string; status: number; headers: Record<string, string> } | null> {
  if (pathname === "/api/metadata") {
    try {
      const meta = await getMetadata(absolutePath);
      return jsonResponse(meta);
    } catch (error) {
      return jsonResponse({ error: error instanceof Error ? error.message : "Unknown error" }, 500);
    }
  }

  if (pathname === "/api/lines") {
    try {
      const offset = Number(url.searchParams.get("offset") || 0);
      const limit = Number(url.searchParams.get("limit") || 50);
      const lines = await readLines(absolutePath, offset, limit);
      return jsonResponse(lines);
    } catch (error) {
      return jsonResponse({ error: error instanceof Error ? error.message : "Unknown error" }, 500);
    }
  }

  const lineMatch = pathname.match(/^\/api\/line\/(\d+)$/);
  if (lineMatch) {
    try {
      const index = Number(lineMatch[1]);
      const result = await readLines(absolutePath, index, 1);
      return jsonResponse(result.lines[0] || null);
    } catch (error) {
      return jsonResponse({ error: error instanceof Error ? error.message : "Unknown error" }, 500);
    }
  }

  return null;
}

async function startServer() {
  if (isDev) {
    // In dev mode, use Vite dev server with custom API middleware
    const { createServer: createViteServer } = await import("vite");
    const tailwindcss = await import("@tailwindcss/vite");
    const vite = await createViteServer({
      root: resolve(__dirname),
      resolve: {
        alias: {
          "@": resolve(__dirname),
        },
      },
      plugins: [tailwindcss.default()],
      server: {
        middlewareMode: true,
      },
      appType: "spa",
    });

    const server = createServer(async (req, res) => {
      const url = new URL(req.url!, `http://localhost:${port}`);
      // Handle API routes first
      const result = await handleApiRequest(url.pathname, url);
      if (result) {
        res.writeHead(result.status, result.headers);
        res.end(result.body);
        return;
      }
      // Delegate to Vite for everything else
      vite.middlewares(req, res);
    });

    server.listen(port);
    console.log("🚀 JSONL Preview Server");
    console.log(`   File: ${absolutePath}`);
    console.log(`   URL:  http://localhost:${port}`);
    console.log("   Mode: Development (HMR enabled)");
    console.log("\nPress Ctrl+C to stop the server");
  } else {
    // In production mode, serve built static files with node:http
    const distDir = resolve(__dirname, "../dist/client");

    const server = createServer(async (req, res) => {
      const url = new URL(req.url!, `http://localhost:${port}`);

      // Handle API routes
      const apiResult = await handleApiRequest(url.pathname, url);
      if (apiResult) {
        res.writeHead(apiResult.status, apiResult.headers);
        res.end(apiResult.body);
        return;
      }

      // Serve static files
      let filePath = resolve(distDir, url.pathname === "/" ? "index.html" : url.pathname.slice(1));
      try {
        const content = await readFile(filePath);
        const ext = filePath.split(".").pop();
        const mimeTypes: Record<string, string> = {
          html: "text/html",
          js: "application/javascript",
          css: "text/css",
          json: "application/json",
          png: "image/png",
          svg: "image/svg+xml",
          ico: "image/x-icon",
          woff: "font/woff",
          woff2: "font/woff2",
        };
        res.writeHead(200, { "Content-Type": mimeTypes[ext || ""] || "application/octet-stream" });
        res.end(content);
      } catch {
        // SPA fallback: serve index.html for unmatched routes
        try {
          const html = await readFile(resolve(distDir, "index.html"), "utf-8");
          res.writeHead(200, { "Content-Type": "text/html" });
          res.end(html);
        } catch {
          res.writeHead(404);
          res.end("Not Found");
        }
      }
    });

    server.listen(port, () => {
      console.log("🚀 JSONL Preview Server");
      console.log(`   File: ${absolutePath}`);
      console.log(`   URL:  http://localhost:${port}`);
      console.log("   Mode: Production");
      console.log("\nPress Ctrl+C to stop the server");

      // Auto-open browser
      const cmd =
        process.platform === "darwin"
          ? "open"
          : process.platform === "win32"
            ? "start"
            : "xdg-open";
      exec(`${cmd} http://localhost:${port}`, () => {
        // Silently ignore errors
      });
    });
  }
}

void startServer();
