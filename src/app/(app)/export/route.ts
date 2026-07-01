import { NextResponse } from "next/server";
import { getNotesForExport } from "@/actions/notes";
import { noteToMarkdown, notesToMarkdown, downloadFileName } from "@/lib/markdown/export";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const noteId = searchParams.get("noteId") ?? undefined;

  const result = await getNotesForExport(noteId);

  if (!result) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  const isSingle = !Array.isArray(result);
  const markdown = isSingle ? noteToMarkdown(result) : notesToMarkdown(result);
  const filename = isSingle
    ? downloadFileName(result.title)
    : `cybernotes-export-${new Date().toISOString().slice(0, 10)}.md`;

  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
