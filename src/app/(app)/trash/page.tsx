import { getNotes } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteList } from "@/components/notes/note-list";

export default async function TrashPage() {
  const user = await getCurrentUser();
  const notes = await getNotes({ trash: "true" });

  return (
    <>
      <AppHeader title="Trash" user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-6xl">
          <p className="mb-4 text-sm text-muted-foreground">
            Notes in trash can be restored or permanently deleted.
          </p>
          <NoteList notes={notes} />
        </div>
      </main>
    </>
  );
}
