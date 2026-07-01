import { z } from "zod";
import { ALLOWED_MIME_TYPES, MAX_ATTACHMENT_SIZE } from "@/lib/constants/categories";

export const attachmentUploadSchema = z.object({
  noteId: z.string().uuid(),
  fileName: z.string().min(1).max(255),
  mimeType: z.enum(ALLOWED_MIME_TYPES),
  sizeBytes: z.number().int().positive().max(MAX_ATTACHMENT_SIZE),
});

export type AttachmentUploadInput = z.infer<typeof attachmentUploadSchema>;
