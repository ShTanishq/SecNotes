import { notFound } from "next/navigation";
import { getNote } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteForm } from "@/components/notes/note-form";

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ noteId: string }>;
}) {
  const { noteId } = await params;
  const user = await getCurrentUser();
  const note = await getNote(noteId);

  if (!note || note.deletedAt) notFound();

  return (
    <>
      <AppHeader title={`Edit: ${note.title}`} user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          <NoteForm
            mode="edit"
            initial={{
              id: note.id,
              title: note.title,
              body: note.body,
              category: note.category,
              difficulty: note.difficulty,
              status: note.status,
              tags: note.tags.map((t) => t.tag.name),
            }}
          />
        </div>
      </main>
    </>
  );
}
