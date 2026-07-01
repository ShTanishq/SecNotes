import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { getNotes } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteFilters } from "@/components/notes/note-filters";
import { NoteList } from "@/components/notes/note-list";
import { Button } from "@/components/ui/button";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;
  const notes = await getNotes(params);

  return (
    <>
      <AppHeader title="All Notes" user={user!}>
        <Button size="sm" asChild>
          <Link href="/notes/new">
            <Plus className="h-4 w-4" />
            New note
          </Link>
        </Button>
      </AppHeader>
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-6xl space-y-6">
          <Suspense fallback={null}>
            <NoteFilters />
          </Suspense>
          <NoteList notes={notes} />
        </div>
      </main>
    </>
  );
}
