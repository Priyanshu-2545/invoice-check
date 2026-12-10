// Checks on the uploaded file, before it goes anywhere.
import { createHash } from "node:crypto";

// Vercel rejects request bodies over 4.5 MB, so we stop at 4 MB.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

// The browser's file type can be faked, so we read the first bytes instead.
const SIGNATURES = [
  { mimeType: "application/pdf", bytes: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  { mimeType: "image/png", bytes: [0x89, 0x50, 0x4e, 0x47] },
  { mimeType: "image/jpeg", bytes: [0xff, 0xd8, 0xff] },
];

export function detectMimeType(file: Uint8Array): string | null {
  const match = SIGNATURES.find((s) => s.bytes.every((byte, i) => file[i] === byte));
  return match?.mimeType ?? null;
}

export function sha256(file: Uint8Array): string {
  return createHash("sha256").update(file).digest("hex");
}
