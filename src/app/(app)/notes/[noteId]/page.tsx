import { notFound } from "next/navigation";
import { getNote } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { AppHeader } from "@/components/layout/app-header";
import { NoteActions } from "@/components/notes/note-actions";
import { MarkdownPreview } from "@/components/editor/markdown-preview";
import { AttachmentGallery } from "@/components/attachments/attachment-gallery";
import {
  CATEGORY_LABELS,
  DIFFICULTY_LABELS,
  STATUS_LABELS,
  STORAGE_BUCKET,
} from "@/lib/constants/categories";
import { formatDateTime } from "@/lib/utils";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ noteId: string }>;
}) {
  const { noteId } = await params;
  const user = await getCurrentUser();
  const note = await getNote(noteId);

  if (!note) notFound();

  const supabase = await createClient();
  const attachmentsWithUrls = await Promise.all(
    note.attachments.map(async (att) => {
      const { data } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(att.storagePath, 3600);
      return { ...att, signedUrl: data?.signedUrl };
    })
  );

  return (
    <>
      <AppHeader title={note.title} user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span className="rounded bg-accent px-2 py-0.5 text-accent-foreground">
              {CATEGORY_LABELS[note.category]}
            </span>
            <span className="rounded bg-muted px-2 py-0.5">
              {DIFFICULTY_LABELS[note.difficulty]}
            </span>
            <span className="rounded bg-muted px-2 py-0.5">
              {STATUS_LABELS[note.status]}
            </span>
            {note.tags.map(({ tag }) => (
              <span key={tag.id} className="rounded bg-muted px-2 py-0.5">
                #{tag.name}
              </span>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            Updated {formatDateTime(note.updatedAt)}
          </p>

          <NoteActions
            noteId={note.id}
            isFavorite={note.isFavorite}
            isArchived={!!note.archivedAt}
            isTrashed={!!note.deletedAt}
          />

          <div className="rounded-lg border border-border p-6">
            <MarkdownPreview content={note.body} />
          </div>

          <section>
            <h2 className="mb-4 text-lg font-semibold">Attachments</h2>
            <AttachmentGallery noteId={note.id} attachments={attachmentsWithUrls} />
          </section>
        </div>
      </main>
    </>
  );
}
