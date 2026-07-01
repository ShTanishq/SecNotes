"use client";

import { useEffect, useState } from "react";
import { MarkdownRenderer } from "@/components/editor/markdown-renderer";

export function MarkdownPreview({ content }: { content: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="markdown-preview min-h-[200px] animate-pulse rounded-lg bg-muted/30 p-4" />
    );
  }

  return <MarkdownRenderer content={content} />;
}
