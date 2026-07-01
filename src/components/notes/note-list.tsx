"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  STATUS_LABELS,
} from "@/lib/constants/categories";
import { formatDateTime } from "@/lib/utils";
import type { Category, Difficulty, NoteStatus } from "@prisma/client";

export type NoteListItem = {
  id: string;
  title: string;
  category: Category;
  difficulty: Difficulty;
  status: NoteStatus;
  isFavorite: boolean;
  updatedAt: Date | string;
  tags: { tag: { name: string } }[];
};

export function NoteCard({ note }: { note: NoteListItem }) {
  const tagPreview = note.tags.slice(0, 3).map((t) => t.tag.name);

  return (
    <Link href={`/notes/${note.id}`}>
      <Card className="transition-colors hover:border-primary/50">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="line-clamp-2 text-base">{note.title}</CardTitle>
            {note.isFavorite && (
              <Star className="h-4 w-4 shrink-0 fill-primary text-primary" />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex flex-wrap gap-2">
            <span className="rounded bg-accent px-2 py-0.5 text-xs text-accent-foreground">
              {CATEGORY_LABELS[note.category]}
            </span>
            <span className="rounded bg-muted px-2 py-0.5 text-xs">
              {DIFFICULTY_LABELS[note.difficulty]}
            </span>
            <span className="rounded bg-muted px-2 py-0.5 text-xs">
              {STATUS_LABELS[note.status]}
            </span>
          </div>
          {tagPreview.length > 0 && (
            <p className="text-xs">#{tagPreview.join(" #")}</p>
          )}
          <p className="text-xs">Updated {formatDateTime(note.updatedAt)}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

export function NoteList({ notes }: { notes: NoteListItem[] }) {
  if (notes.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-12 text-center">
        <p className="text-muted-foreground">No notes found.</p>
        <Link href="/notes/new" className="mt-2 inline-block text-sm text-primary hover:underline">
          Create your first note
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}
