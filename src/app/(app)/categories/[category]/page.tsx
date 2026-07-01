import { Category } from "@prisma/client";
import { getNotes } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteList } from "@/components/notes/note-list";
import { CATEGORY_LABELS } from "@/lib/constants/categories";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categoryParam } = await params;
  const categoryKey = categoryParam.toUpperCase() as Category;
  const user = await getCurrentUser();

  if (!Object.keys(CATEGORY_LABELS).includes(categoryKey)) {
    return (
      <>
        <AppHeader title="Category not found" user={user!} />
        <main className="flex-1 overflow-y-auto p-6">
          <p className="text-muted-foreground">Invalid category.</p>
        </main>
      </>
    );
  }

  const notes = await getNotes({ category: categoryKey });

  return (
    <>
      <AppHeader title={CATEGORY_LABELS[categoryKey]} user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-6xl">
          <NoteList notes={notes} />
        </div>
      </main>
    </>
  );
}
