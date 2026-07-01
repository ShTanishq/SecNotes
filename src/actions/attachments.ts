"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { attachmentUploadSchema } from "@/lib/validations/attachment";
import { STORAGE_BUCKET } from "@/lib/constants/categories";
import { sanitizeFileName } from "@/lib/utils";

export async function registerAttachment(input: {
  noteId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storagePath: string;
}) {
  const user = await requireUser();
  const parsed = attachmentUploadSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }

  const note = await prisma.note.findFirst({
    where: { id: parsed.data.noteId, userId: user.id },
  });

  if (!note) {
    return { error: "Note not found" };
  }

  const attachment = await prisma.attachment.create({
    data: {
      noteId: parsed.data.noteId,
      userId: user.id,
      fileName: parsed.data.fileName,
      mimeType: parsed.data.mimeType,
      sizeBytes: parsed.data.sizeBytes,
      storagePath: input.storagePath,
    },
  });

  revalidatePath(`/notes/${parsed.data.noteId}`);
  return { data: attachment };
}

export async function deleteAttachment(id: string) {
  const user = await requireUser();

  const attachment = await prisma.attachment.findFirst({
    where: { id, userId: user.id },
  });

  if (!attachment) {
    return { error: "Attachment not found" };
  }

  const supabase = await createClient();
  await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([attachment.storagePath]);

  await prisma.attachment.delete({ where: { id } });

  revalidatePath(`/notes/${attachment.noteId}`);
  return { success: true };
}

export async function getAttachmentUrl(storagePath: string) {
  const user = await requireUser();
  if (!storagePath.startsWith(`${user.id}/`)) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(storagePath, 3600);

  return data?.signedUrl ?? null;
}

