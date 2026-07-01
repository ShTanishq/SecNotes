"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { slugifyTag } from "@/lib/utils";
import {
  noteCreateSchema,
  noteUpdateSchema,
  noteFilterSchema,
} from "@/lib/validations/note";
import type { Prisma } from "@prisma/client";

const noteInclude = {
  tags: { include: { tag: true } },
  attachments: true,
} satisfies Prisma.NoteInclude;

async function syncTags(userId: string, noteId: string, tagNames: string[]) {
  const slugs = [...new Set(tagNames.map(slugifyTag).filter(Boolean))];

  await prisma.noteTag.deleteMany({ where: { noteId } });

  for (const name of slugs) {
    const tag = await prisma.tag.upsert({
      where: { userId_name: { userId, name } },
      create: { userId, name },
      update: {},
    });

    await prisma.noteTag.create({
      data: { noteId, tagId: tag.id },
    });
  }
}

function buildWhere(userId: string, filters: ReturnType<typeof noteFilterSchema.parse>) {
  const where: Prisma.NoteWhereInput = { userId };

  if (filters.trash) {
    where.deletedAt = { not: null };
  } else {
    where.deletedAt = null;
    if (filters.archived) {
      where.archivedAt = { not: null };
    } else {
      where.archivedAt = null;
    }
  }

  if (filters.favorites) where.isFavorite = true;
  if (filters.category) where.category = filters.category;
  if (filters.difficulty) where.difficulty = filters.difficulty;
  if (filters.status) where.status = filters.status;

  if (filters.tag) {
    where.tags = {
      some: { tag: { name: slugifyTag(filters.tag) } },
    };
  }

  return where;
}

export async function createNote(input: unknown) {
  const user = await requireUser();
  const parsed = noteCreateSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const { tags, ...data } = parsed.data;

  const note = await prisma.note.create({
    data: { ...data, userId: user.id },
    include: noteInclude,
  });

  await syncTags(user.id, note.id, tags);

  revalidatePath("/notes");
  revalidatePath("/dashboard");

  const full = await prisma.note.findUnique({
    where: { id: note.id },
    include: noteInclude,
  });

  return { data: full };
}

export async function updateNote(input: unknown) {
  const user = await requireUser();
  const parsed = noteUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const { id, tags, ...data } = parsed.data;

  const existing = await prisma.note.findFirst({
    where: { id, userId: user.id },
  });

  if (!existing) {
    return { error: "Note not found" };
  }

  await prisma.note.update({
    where: { id },
    data,
  });

  if (tags !== undefined) {
    await syncTags(user.id, id, tags);
  }

  revalidatePath("/notes");
  revalidatePath(`/notes/${id}`);
  revalidatePath("/dashboard");

  const full = await prisma.note.findUnique({
    where: { id },
    include: noteInclude,
  });

  return { data: full };
}

export async function getNote(id: string) {
  const user = await requireUser();

  return prisma.note.findFirst({
    where: { id, userId: user.id },
    include: noteInclude,
  });
}

export async function getNotes(filtersInput: Record<string, string | undefined>) {
  const user = await requireUser();
  const parsed = noteFilterSchema.safeParse(filtersInput);

  if (!parsed.success) {
    return [];
  }

  const where = buildWhere(user.id, parsed.data);
  const q = parsed.data.q?.trim();

  if (q) {
    const ids = parsed.data.trash
      ? await prisma.$queryRaw<{ id: string }[]>`
          SELECT id FROM notes
          WHERE user_id = ${user.id}::uuid
            AND deleted_at IS NOT NULL
            AND search_vector @@ plainto_tsquery('english', ${q})
          ORDER BY ts_rank(search_vector, plainto_tsquery('english', ${q})) DESC
          LIMIT 100
        `
      : await prisma.$queryRaw<{ id: string }[]>`
          SELECT id FROM notes
          WHERE user_id = ${user.id}::uuid
            AND deleted_at IS NULL
            AND search_vector @@ plainto_tsquery('english', ${q})
          ORDER BY ts_rank(search_vector, plainto_tsquery('english', ${q})) DESC
          LIMIT 100
        `;

    const idList = ids.map((r) => r.id);
    if (idList.length === 0) return [];

    return prisma.note.findMany({
      where: { ...where, id: { in: idList } },
      include: noteInclude,
      orderBy: { updatedAt: "desc" },
    });
  }

  return prisma.note.findMany({
    where,
    include: noteInclude,
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
}

export async function toggleFavorite(id: string) {
  const user = await requireUser();
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!note) return { error: "Note not found" };

  await prisma.note.update({
    where: { id },
    data: { isFavorite: !note.isFavorite },
  });

  revalidatePath("/notes");
  revalidatePath("/favorites");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function archiveNote(id: string) {
  const user = await requireUser();
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!note) return { error: "Note not found" };

  await prisma.note.update({
    where: { id },
    data: {
      archivedAt: note.archivedAt ? null : new Date(),
      deletedAt: null,
    },
  });

  revalidatePath("/notes");
  revalidatePath("/archive");
  return { success: true };
}

export async function trashNote(id: string) {
  const user = await requireUser();
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!note) return { error: "Note not found" };

  await prisma.note.update({
    where: { id },
    data: { deletedAt: new Date(), archivedAt: null },
  });

  revalidatePath("/notes");
  revalidatePath("/trash");
  return { success: true };
}

export async function restoreNote(id: string) {
  const user = await requireUser();
  const note = await prisma.note.findFirst({ where: { id, userId: user.id } });
  if (!note) return { error: "Note not found" };

  await prisma.note.update({
    where: { id },
    data: { deletedAt: null },
  });

  revalidatePath("/notes");
  revalidatePath("/trash");
  return { success: true };
}

export async function permanentlyDeleteNote(id: string) {
  const user = await requireUser();
  const note = await prisma.note.findFirst({
    where: { id, userId: user.id, deletedAt: { not: null } },
  });
  if (!note) return { error: "Note not found in trash" };

  await prisma.note.delete({ where: { id } });
  revalidatePath("/trash");
  return { success: true };
}

export async function getDashboardStats() {
  const user = await requireUser();

  const [total, favorites, recent, categoryCounts] = await Promise.all([
    prisma.note.count({
      where: { userId: user.id, deletedAt: null, archivedAt: null },
    }),
    prisma.note.count({
      where: { userId: user.id, isFavorite: true, deletedAt: null },
    }),
    prisma.note.findMany({
      where: { userId: user.id, deletedAt: null, archivedAt: null },
      include: noteInclude,
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.note.groupBy({
      by: ["category"],
      where: { userId: user.id, deletedAt: null, archivedAt: null },
      _count: { category: true },
    }),
  ]);

  return { total, favorites, recent, categoryCounts };
}

export async function getUserTags() {
  const user = await requireUser();
  return prisma.tag.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
    include: { _count: { select: { notes: true } } },
  });
}

export async function getNotesForExport(noteId?: string) {
  const user = await requireUser();

  if (noteId) {
    return prisma.note.findFirst({
      where: { id: noteId, userId: user.id },
      include: noteInclude,
    });
  }

  return prisma.note.findMany({
    where: { userId: user.id, deletedAt: null },
    include: noteInclude,
    orderBy: { updatedAt: "desc" },
  });
}
