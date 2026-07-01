import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteForm } from "@/components/notes/note-form";

export default async function NewNotePage() {
  const user = await getCurrentUser();

  return (
    <>
      <AppHeader title="New Note" user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          <NoteForm mode="create" />
        </div>
      </main>
    </>
  );
}
