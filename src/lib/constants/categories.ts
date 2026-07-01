import { Category, Difficulty, NoteStatus } from "@prisma/client";

export const CATEGORY_LABELS: Record<Category, string> = {
  WEB_SECURITY: "Web Security",
  NETWORK_SECURITY: "Network Security",
  ACTIVE_DIRECTORY: "Active Directory",
  CLOUD_SECURITY: "Cloud Security",
  MALWARE_ANALYSIS: "Malware Analysis",
  REVERSE_ENGINEERING: "Reverse Engineering",
  DIGITAL_FORENSICS: "Digital Forensics",
  LINUX: "Linux",
  WINDOWS: "Windows",
  OSINT: "OSINT",
  BUG_BOUNTY: "Bug Bounty",
  CTF_WRITEUPS: "CTF Writeups",
  CRYPTOGRAPHY: "Cryptography",
  MOBILE_SECURITY: "Mobile Security",
  WIRELESS_SECURITY: "Wireless Security",
  API_SECURITY: "API Security",
  PROGRAMMING: "Programming",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
};

export const STATUS_LABELS: Record<NoteStatus, string> = {
  DRAFT: "Draft",
  COMPLETE: "Complete",
};

export const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value: value as Category,
  label,
}));

export const DIFFICULTIES = Object.entries(DIFFICULTY_LABELS).map(([value, label]) => ({
  value: value as Difficulty,
  label,
}));

export const STATUSES = Object.entries(STATUS_LABELS).map(([value, label]) => ({
  value: value as NoteStatus,
  label,
}));

export const STORAGE_BUCKET = "note-attachments";
export const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
] as const;

export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];
