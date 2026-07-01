"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Category, Difficulty, NoteStatus } from "@prisma/client";
import { createNote, updateNote } from "@/actions/notes";
import { MarkdownEditor } from "@/components/editor/markdown-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES, DIFFICULTIES, STATUSES } from "@/lib/constants/categories";

type NoteFormProps = {
  mode: "create" | "edit";
  initial?: {
    id: string;
    title: string;
    body: string;
    category: Category;
    difficulty: Difficulty;
    status: NoteStatus;
    tags: string[];
  };
};

export function NoteForm({ mode, initial }: NoteFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [category, setCategory] = useState<Category>(
    initial?.category ?? Category.WEB_SECURITY
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initial?.difficulty ?? Difficulty.MEDIUM
  );
  const [status, setStatus] = useState<NoteStatus>(
    initial?.status ?? NoteStatus.DRAFT
  );
  const [tagsInput, setTagsInput] = useState(
    initial?.tags?.join(", ") ?? ""
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    startTransition(async () => {
      const payload = { title, body, category, difficulty, status, tags };
      const result =
        mode === "create"
          ? await createNote(payload)
          : await updateNote({ id: initial!.id, ...payload });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(mode === "create" ? "Note created" : "Note saved");
      router.push(`/notes/${result.data!.id}`);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="SQL Injection on /login endpoint"
            required
          />
        </div>

        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Difficulty</Label>
          <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DIFFICULTIES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as NoteStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="sqli, burp, owasp"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Content</Label>
        <MarkdownEditor value={body} onChange={setBody} />
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : mode === "create" ? "Create note" : "Save changes"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
