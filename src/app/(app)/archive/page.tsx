import { getNotes } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteList } from "@/components/notes/note-list";

export default async function ArchivePage() {
  const user = await getCurrentUser();
  const notes = await getNotes({ archived: "true" });

  return (
    <>
      <AppHeader title="Archive" user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-6xl">
          <NoteList notes={notes} />
        </div>
      </main>
    </>
  );
}
