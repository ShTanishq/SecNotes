import Link from "next/link";
import { Download } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getUserTags } from "@/actions/notes";
import { AppHeader } from "@/components/layout/app-header";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  const tags = await getUserTags();

  return (
    <>
      <AppHeader title="Settings" user={user!} />
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-2xl space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Email:</span> {user!.email}
              </p>
              {user!.name && (
                <p>
                  <span className="text-muted-foreground">Name:</span> {user!.name}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Toggle dark / light mode</p>
              <ThemeToggle />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Export</CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="outline" asChild>
                <Link href="/export">
                  <Download className="h-4 w-4" />
                  Export all notes as Markdown
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Your tags ({tags.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {tags.length === 0 ? (
                <p className="text-sm text-muted-foreground">No tags yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/tags/${tag.name}`}
                      className="rounded bg-muted px-2 py-1 text-sm hover:bg-accent"
                    >
                      #{tag.name} ({tag._count.notes})
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
