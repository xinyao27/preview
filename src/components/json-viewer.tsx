/* agent-frontmatter:start
AGENT: JSON Viewer
PURPOSE: Display JSON content using Monaco Editor with terminal aesthetic
USAGE: Import and use in modal for detail view
EXPORTS: JsonViewer (default)
FEATURES:
  - Monaco editor integration with custom theme
  - Read-only JSON display
  - Syntax highlighting
  - Modal overlay with design system
  - Keyboard shortcuts (ESC to close)
  - Terminal-inspired styling
SEARCHABLE: monaco, json viewer, modal, dialog
agent-frontmatter:end */

import { init } from "modern-monaco";
import { useEffect, useRef } from "react";
import type { LineData } from "../parser";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Kbd } from "./ui/kbd";
import { Separator } from "./ui/separator";

interface JsonViewerProps {
  line: LineData;
  onClose: () => void;
}

export default function JsonViewer({ line, onClose }: JsonViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    let mounted = true;

    (async () => {
      try {
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error("Monaco init timeout")), 5000);
        });

        const monaco = (await Promise.race([
          init({ theme: "vitesse-light" }),
          timeoutPromise,
        ])) as Awaited<ReturnType<typeof init>>;

        if (!mounted || !containerRef.current) return;

        const jsonString = line.valid
          ? JSON.stringify(line.data, null, 2)
          : `// Parse Error: ${line.error}\n\n${line.raw}`;

        const editor = monaco.editor.create(containerRef.current);

        const model = monaco.editor.createModel(
          jsonString,
          line.valid ? "json" : "plaintext",
        );

        editor.setModel(model);

        editor.updateOptions({
          theme: "vs-dark",
          readOnly: true,
          minimap: { enabled: true },
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          fontSize: 13,
          fontFamily: "JetBrains Mono Variable, monospace",
          wordWrap: "on",
          folding: true,
          renderLineHighlight: "all",
          scrollbar: {
            verticalScrollbarSize: 10,
            horizontalScrollbarSize: 10,
          },
        });

        editorRef.current = editor;

        requestAnimationFrame(() => {
          if (editorRef.current) {
            editorRef.current.layout();
          }
        });
      } catch (error) {
        console.error("Failed to initialize Monaco editor:", error);
      }
    })();

    return () => {
      mounted = false;
      if (editorRef.current) {
        editorRef.current.dispose();
        editorRef.current = null;
      }
    };
  }, [line]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-background/95 p-4 backdrop-blur-sm"
      onClick={onClose}
      onKeyDown={(e) => {
        if (e.key === "Enter") onClose();
      }}
    >
      <div
        className="flex max-h-[90vh] min-h-[50vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="text-primary text-xl">▶</span>
            <div>
              <h2 className="flex items-center gap-2 font-bold text-lg">
                <span>JSON Detail</span>
                {!line.valid && (
                  <Badge variant="destructive" className="text-xs">
                    PARSE ERROR
                  </Badge>
                )}
              </h2>
              <div className="mt-1 flex items-center gap-2 text-muted-foreground text-sm">
                <span className="text-primary">◆</span>
                <span className="font-medium">Line:</span>
                <Badge variant="outline" className="font-mono text-xs">
                  {String(line.index).padStart(6, "0")}
                </Badge>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-9 w-9 hover:bg-muted"
            title="Close"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <title>Close</title>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </Button>
        </div>

        <Separator />

        {/* Monaco Editor */}
        <div
          ref={containerRef}
          className="min-h-0 flex-1"
          style={{ height: "70vh" }}
        />

        <Separator />

        {/* Footer */}
        <div className="flex items-center justify-between bg-muted/30 px-6 py-3">
          <div className="flex items-center gap-4 text-muted-foreground text-sm">
            <div className="flex items-center gap-2">
              <span className="text-primary">→</span>
              <span>Read-only view</span>
            </div>
            {line.valid && (
              <div className="flex items-center gap-2">
                <span className="text-primary">◆</span>
                <span>{Object.keys(line.data).length} keys</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <span>Press</span>
            <Kbd>ESC</Kbd>
            <span>to close</span>
          </div>
        </div>
      </div>
    </div>
  );
}
