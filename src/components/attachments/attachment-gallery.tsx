"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { registerAttachment, deleteAttachment } from "@/actions/attachments";
import { ALLOWED_MIME_TYPES, MAX_ATTACHMENT_SIZE, STORAGE_BUCKET } from "@/lib/constants/categories";
import { buildStoragePath } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type AttachmentItem = {
  id: string;
  fileName: string;
  storagePath: string;
  mimeType: string;
  signedUrl?: string | null;
};

export function AttachmentGallery({
  noteId,
  attachments: initial,
}: {
  noteId: string;
  attachments: AttachmentItem[];
}) {
  const [attachments, setAttachments] = useState(initial);
  const [isPending, startTransition] = useTransition();

  async function handleUpload(file: File) {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      toast.error("Only PNG, JPEG, GIF, and WebP images are allowed");
      return;
    }
    if (file.size > MAX_ATTACHMENT_SIZE) {
      toast.error("File must be under 5 MB");
      return;
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("Not authenticated");
      return;
    }

    const attachmentId = crypto.randomUUID();
    const storagePath = buildStoragePath(user.id, noteId, attachmentId, file.name);

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(storagePath, file);

    if (uploadError) {
      toast.error(uploadError.message);
      return;
    }

    const result = await registerAttachment({
      noteId,
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      storagePath,
    });

    if (result.error) {
      toast.error(result.error);
      return;
    }

    const { data: signed } = await supabase.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(storagePath, 3600);

    setAttachments((prev) => [
      ...prev,
      { ...result.data!, signedUrl: signed?.signedUrl },
    ]);
    toast.success("Attachment uploaded");
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      const result = await deleteAttachment(id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      setAttachments((prev) => prev.filter((a) => a.id !== id));
      toast.success("Attachment deleted");
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label className="cursor-pointer">
          <input
            type="file"
            accept={ALLOWED_MIME_TYPES.join(",")}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file);
              e.target.value = "";
            }}
          />
          <Button type="button" variant="outline" size="sm" asChild>
            <span>
              <Upload className="h-4 w-4" />
              Upload screenshot
            </span>
          </Button>
        </label>
        <span className="text-xs text-muted-foreground">Max 5 MB · PNG, JPEG, GIF, WebP</span>
      </div>

      {attachments.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {attachments.map((att) => (
            <div key={att.id} className="group relative overflow-hidden rounded-lg border border-border">
              {att.signedUrl && (
                <Image
                  src={att.signedUrl}
                  alt={att.fileName}
                  width={400}
                  height={300}
                  className="h-48 w-full object-cover"
                />
              )}
              <div className="flex items-center justify-between p-2 text-xs">
                <span className="truncate text-muted-foreground">{att.fileName}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  disabled={isPending}
                  onClick={() => handleDelete(att.id)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
