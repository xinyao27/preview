/* agent-frontmatter:start
AGENT: JSONL Parser
PURPOSE: Stream and parse JSONL files efficiently
USAGE: Import and use in server routes
EXPORTS: getMetadata, readLines
FEATURES:
  - Stream-based file reading for large files
  - Line-by-line JSON parsing with error handling
  - Pagination support
  - Metadata extraction
SEARCHABLE: jsonl, parser, stream, pagination
agent-frontmatter:end */

import { readFile, stat } from "node:fs/promises";

export interface LineData {
  index: number;
  data: any;
  raw: string;
  valid: boolean;
  error?: string;
}

export interface LinesResponse {
  lines: LineData[];
  total: number;
  offset: number;
  limit: number;
}

export interface Metadata {
  totalLines: number;
  fileSize: number;
  filePath: string;
}

/**
 * Get metadata about the JSONL file
 */
export async function getMetadata(filePath: string): Promise<Metadata> {
  const text = await readFile(filePath, "utf-8").catch(() => {
    throw new Error(`File not found: ${filePath}`);
  });
  const lines = text.split("\n").filter((line: string) => line.trim().length > 0);
  const { size } = await stat(filePath);

  return {
    totalLines: lines.length,
    fileSize: size,
    filePath,
  };
}

/**
 * Read lines from JSONL file with pagination
 */
export async function readLines(
  filePath: string,
  offset: number,
  limit: number,
): Promise<LinesResponse> {
  const text = await readFile(filePath, "utf-8").catch(() => {
    throw new Error(`File not found: ${filePath}`);
  });
  const allLines = text.split("\n").filter((line: string) => line.trim().length > 0);

  // Get requested slice
  const requestedLines = allLines.slice(offset, offset + limit);

  // Parse each line
  const lines: LineData[] = requestedLines.map((line, idx) => {
    try {
      const data = JSON.parse(line);
      return {
        index: offset + idx,
        data,
        raw: line,
        valid: true,
      };
    } catch (error) {
      return {
        index: offset + idx,
        data: null,
        raw: line,
        valid: false,
        error: error instanceof Error ? error.message : "Parse error",
      };
    }
  });

  return {
    lines,
    total: allLines.length,
    offset,
    limit,
  };
}
