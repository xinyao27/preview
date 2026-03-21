/* agent-frontmatter:start
AGENT: React App
PURPOSE: Main React application component with modern terminal aesthetic
USAGE: Entry point for React UI
EXPORTS: App (default)
FEATURES:
  - JSONL metadata loading with stats display
  - Line list with smooth pagination
  - Line detail viewer modal
  - Error handling with design system components
  - Terminal-inspired UI with green accents
SEARCHABLE: react, app, main component, jsonl viewer
agent-frontmatter:end */

import { useCallback, useEffect, useRef, useState } from "react";

import JsonViewer from "./components/json-viewer";
import { Alert, AlertDescription } from "./components/ui/alert";
import { Badge } from "./components/ui/badge";
import { Button } from "./components/ui/button";
import { Card, CardContent } from "./components/ui/card";
import { Separator } from "./components/ui/separator";
import { Spinner } from "./components/ui/spinner";
import type { LineData } from "./parser";

interface Metadata {
  totalLines: number;
  fileSize: number;
  filePath: string;
}

export default function App() {
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [lines, setLines] = useState<LineData[]>([]);
  const [selectedLine, setSelectedLine] = useState<LineData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initialLoadDone = useRef(false);

  useEffect(() => {
    fetch("/api/metadata")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setMetadata(data);
        }
      })
      .catch((err) => {
        setError(err.message);
      });
  }, []);

  const loadLines = useCallback(
    async (offset: number, limit: number) => {
      if (loading) return;
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/lines?offset=${offset}&limit=${limit}`);
        const data = await res.json();

        if (data.error) {
          setError(data.error);
        } else {
          setLines((prev) => {
            const existingIndices = new Set(prev.map((line) => line.index));
            const newLines = data.lines.filter(
              (line: LineData) => !existingIndices.has(line.index),
            );
            return [...prev, ...newLines];
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load lines");
      } finally {
        setLoading(false);
      }
    },
    [loading],
  );

  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      void loadLines(0, 50);
    }
  }, [loadLines]);

  const loadMore = () => {
    if (metadata && lines.length < metadata.totalLines) {
      void loadLines(lines.length, 50);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (error) {
    return (
      <div className="bg-background flex min-h-screen items-center justify-center p-4">
        <Alert variant="destructive" className="animate-fade-in max-w-lg">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <h2 className="mb-1 text-lg font-bold">Error Loading JSONL</h2>
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </div>
          </div>
        </Alert>
      </div>
    );
  }

  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Terminal-style Header */}
      <header className="animate-fade-in border-border/40 bg-card border-b backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="mb-4 flex items-baseline gap-3">
            <span className="text-primary animate-pulse">▶</span>
            <h1 className="text-3xl font-bold tracking-tight">
              JSONL<span className="text-primary">_</span>PREVIEW
            </h1>
          </div>

          {metadata && (
            <div className="text-muted-foreground flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-primary">◆</span>
                <span className="font-medium">Lines:</span>
                <Badge variant="outline" className="font-mono">
                  {metadata.totalLines.toLocaleString()}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary">◆</span>
                <span className="font-medium">Size:</span>
                <Badge variant="outline" className="font-mono">
                  {formatFileSize(metadata.fileSize)}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-primary">◆</span>
                <span className="font-medium">Path:</span>
                <code className="max-w-md truncate text-xs" title={metadata.filePath}>
                  {metadata.filePath}
                </code>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Progress Indicator */}
        {metadata && lines.length > 0 && (
          <div className="animate-fade-in mb-6">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                Loaded {lines.length} of {metadata.totalLines} lines
              </span>
              <span className="text-primary font-medium">
                {Math.round((lines.length / metadata.totalLines) * 100)}%
              </span>
            </div>
            <div className="bg-muted h-1 w-full overflow-hidden rounded-full">
              <div
                className="bg-primary h-full transition-all duration-500 ease-out"
                style={{
                  width: `${(lines.length / metadata.totalLines) * 100}%`,
                }}
              />
            </div>
            <Separator className="mt-6" />
          </div>
        )}

        {/* Line List */}
        <div className="space-y-2">
          {lines.map((line, idx) => (
            <Card
              key={line.index}
              className={`group animate-fade-in border-border/50 hover:border-primary/50 hover:shadow-primary/5 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                !line.valid ? "border-destructive/50" : ""
              }`}
              style={{ animationDelay: `${idx * 20}ms` }}
              onClick={() => setSelectedLine(line)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setSelectedLine(line);
              }}
            >
              <CardContent className="p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-primary group-hover:text-primary/80 transition-colors">
                      →
                    </span>
                    <span className="text-muted-foreground font-mono text-xs">
                      {String(line.index).padStart(6, "0")}
                    </span>
                  </div>
                  {!line.valid && (
                    <Badge variant="destructive" className="text-xs">
                      INVALID
                    </Badge>
                  )}
                </div>
                <pre className="overflow-hidden font-mono text-sm leading-relaxed text-ellipsis whitespace-nowrap opacity-80 transition-opacity group-hover:opacity-100">
                  {line.valid ? JSON.stringify(line.data).slice(0, 200) : line.raw.slice(0, 200)}
                  {(line.valid ? JSON.stringify(line.data).length : line.raw.length) > 200 && (
                    <span className="text-muted-foreground">...</span>
                  )}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Loading State */}
        {loading && lines.length === 0 && (
          <div className="animate-fade-in flex flex-col items-center justify-center py-20">
            <Spinner className="text-primary mb-4 h-8 w-8" />
            <p className="text-muted-foreground text-sm">Parsing JSONL data...</p>
          </div>
        )}

        {/* Load More */}
        {metadata && lines.length < metadata.totalLines && (
          <div className="animate-fade-in mt-8 flex justify-center">
            <Button onClick={loadMore} disabled={loading} size="lg" className="gap-2 font-mono">
              {loading ? (
                <>
                  <Spinner className="h-4 w-4" />
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <span>Load More</span>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {lines.length} / {metadata.totalLines}
                  </Badge>
                </>
              )}
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && lines.length === 0 && !error && (
          <div className="animate-fade-in flex flex-col items-center justify-center py-20 text-center">
            <div className="text-muted-foreground mb-4 text-5xl">◇</div>
            <p className="text-muted-foreground">No lines loaded yet</p>
          </div>
        )}
      </main>

      {/* Detail Viewer */}
      {selectedLine && <JsonViewer line={selectedLine} onClose={() => setSelectedLine(null)} />}
    </div>
  );
}
