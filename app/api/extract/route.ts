// POST a PDF/PNG/JPG, get back the extracted fields and the file's hash.
// The file is held in memory only; we never save or log it.
import { fail } from "@/lib/api";
import { extractInvoice, ExtractionError } from "@/lib/gemini";
import { MAX_FILE_BYTES } from "@/lib/limits";
import { isRateLimited } from "@/lib/rate-limit";
import { detectMimeType, sha256 } from "@/lib/upload";

// Reading a scan can be slow, so allow this route up to 60 seconds on Vercel.
export const maxDuration = 60;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (isRateLimited(ip)) return fail("error.rateLimit", 429);

  // Reject huge requests before reading them (100 KB spare for form overhead).
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_FILE_BYTES + 100_000) return fail("error.fileSize", 413);

  const form = await request.formData().catch(() => null);
  const upload = form?.get("file");
  if (!(upload instanceof File)) return fail("error.noFile", 400);
  if (upload.size > MAX_FILE_BYTES) return fail("error.fileSize", 413);

  const file = new Uint8Array(await upload.arrayBuffer());
  const mimeType = detectMimeType(file);
  if (!mimeType) return fail("error.fileType", 415);

  try {
    const invoice = await extractInvoice(file, mimeType);
    return Response.json({ invoice, file_hash: sha256(file) });
  } catch (error) {
    if (error instanceof ExtractionError) return fail(error.key, error.status);
    return fail("error.aiFailed", 500);
  }
}
