import Link from "next/link";
import { getDashboardStats } from "@/actions/notes";
import { getCurrentUser } from "@/lib/auth/session";
import { AppHeader } from "@/components/layout/app-header";
import { NoteList } from "@/components/notes/note-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/lib/constants/categories";
import type { Category } from "@prisma/client";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const { total, favorites, recent, categoryCounts } = await getDashboardStats();

  const topCategories = categoryCounts
    .sort((a, b) => b._count.category - a._count.category)
    .slice(0, 6);

  return (
    <>
      <AppHeader title="Dashboard" user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{total}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Favorites
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{favorites}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Categories Used
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{categoryCounts.length}</p>
              </CardContent>
            </Card>
          </div>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recently edited</h2>
              <Link href="/notes" className="text-sm text-primary hover:underline">
                View all
              </Link>
            </div>
            <NoteList notes={recent} />
          </section>

          <section>
            <h2 className="mb-4 text-lg font-semibold">Quick jump — categories</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {topCategories.map(({ category, _count }) => (
                <Link
                  key={category}
                  href={`/categories/${category.toLowerCase()}`}
                  className="rounded-lg border border-border p-4 transition-colors hover:border-primary/50"
                >
                  <p className="font-medium">
                    {CATEGORY_LABELS[category as Category]}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {_count.category} note{_count.category !== 1 ? "s" : ""}
                  </p>
                </Link>
              ))}
              {topCategories.length === 0 && (
                <p className="text-muted-foreground">No notes yet. Create one to get started.</p>
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
