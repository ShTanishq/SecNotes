import { CATEGORY_LABELS, DIFFICULTY_LABELS, STATUS_LABELS } from "@/lib/constants/categories";
import type { Note, Tag, Attachment } from "@prisma/client";

type NoteWithRelations = Note & {
  tags: { tag: Tag }[];
  attachments: Attachment[];
};

export function noteToMarkdown(note: NoteWithRelations): string {
  const tagNames = note.tags.map((t) => t.tag.name).join(", ");
  const lines = [
    `# ${note.title}`,
    "",
    "---",
    "",
    `**Category:** ${CATEGORY_LABELS[note.category]}`,
    `**Difficulty:** ${DIFFICULTY_LABELS[note.difficulty]}`,
    `**Status:** ${STATUS_LABELS[note.status]}`,
  ];

  if (tagNames) {
    lines.push(`**Tags:** ${tagNames}`);
  }

  lines.push(
    `**Created:** ${note.createdAt.toISOString()}`,
    `**Updated:** ${note.updatedAt.toISOString()}`,
    "",
    "---",
    "",
    note.body
  );

  if (note.attachments.length > 0) {
    lines.push("", "## Attachments", "");
    for (const att of note.attachments) {
      lines.push(`- ${att.fileName} (${att.mimeType})`);
    }
  }

  return lines.join("\n");
}

export function notesToMarkdown(notes: NoteWithRelations[]): string {
  return notes.map(noteToMarkdown).join("\n\n---\n\n");
}

export function downloadFileName(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
  return `${slug || "note"}.md`;
}
