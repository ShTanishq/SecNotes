import { z } from "zod";
import { Category, Difficulty, NoteStatus } from "@prisma/client";

export const noteCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(500),
  body: z.string().max(500_000).default(""),
  category: z.nativeEnum(Category),
  difficulty: z.nativeEnum(Difficulty).default(Difficulty.MEDIUM),
  status: z.nativeEnum(NoteStatus).default(NoteStatus.DRAFT),
  tags: z.array(z.string().min(1).max(100)).max(20).default([]),
});

export const noteUpdateSchema = noteCreateSchema.partial().extend({
  id: z.string().uuid(),
});

export const noteFilterSchema = z.object({
  q: z.string().max(200).optional(),
  category: z.nativeEnum(Category).optional(),
  difficulty: z.nativeEnum(Difficulty).optional(),
  status: z.nativeEnum(NoteStatus).optional(),
  tag: z.string().max(100).optional(),
  favorites: z.coerce.boolean().optional(),
  archived: z.coerce.boolean().optional(),
  trash: z.coerce.boolean().optional(),
});

export type NoteCreateInput = z.infer<typeof noteCreateSchema>;
export type NoteUpdateInput = z.infer<typeof noteUpdateSchema>;
export type NoteFilterInput = z.infer<typeof noteFilterSchema>;
