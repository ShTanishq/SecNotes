"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Archive,
  Download,
  Pencil,
  Star,
  Trash2,
  RotateCcw,
} from "lucide-react";
import {
  toggleFavorite,
  archiveNote,
  trashNote,
  restoreNote,
  permanentlyDeleteNote,
} from "@/actions/notes";
import { Button } from "@/components/ui/button";

interface NoteActionsProps {
  noteId: string;
  isFavorite: boolean;
  isArchived: boolean;
  isTrashed: boolean;
}

export function NoteActions({
  noteId,
  isFavorite,
  isArchived,
  isTrashed,
}: NoteActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<unknown>, message: string) {
    startTransition(async () => {
      const result = await action();
      if (result && typeof result === "object" && "error" in result && result.error) {
        toast.error(String(result.error));
        return;
      }
      toast.success(message);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {!isTrashed && (
        <>
          <Button variant="outline" size="sm" asChild>
            <a href={`/notes/${noteId}/edit`}>
              <Pencil className="h-4 w-4" />
              Edit
            </a>
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => run(() => toggleFavorite(noteId), isFavorite ? "Unfavorited" : "Favorited")}
          >
            <Star className={`h-4 w-4 ${isFavorite ? "fill-primary text-primary" : ""}`} />
            {isFavorite ? "Unfavorite" : "Favorite"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => run(() => archiveNote(noteId), isArchived ? "Unarchived" : "Archived")}
          >
            <Archive className="h-4 w-4" />
            {isArchived ? "Unarchive" : "Archive"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => run(() => trashNote(noteId), "Moved to trash")}
          >
            <Trash2 className="h-4 w-4" />
            Trash
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a href={`/export?noteId=${noteId}`}>
              <Download className="h-4 w-4" />
              Export
            </a>
          </Button>
        </>
      )}

      {isTrashed && (
        <>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => run(() => restoreNote(noteId), "Note restored")}
          >
            <RotateCcw className="h-4 w-4" />
            Restore
          </Button>
          <Button
            variant="destructive"
            size="sm"
            disabled={isPending}
            onClick={() =>
              run(() => permanentlyDeleteNote(noteId), "Permanently deleted")
            }
          >
            <Trash2 className="h-4 w-4" />
            Delete forever
          </Button>
        </>
      )}
    </div>
  );
}
