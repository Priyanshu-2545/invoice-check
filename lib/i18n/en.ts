// All user-facing text lives here. To add a language, copy this object into
// another file with the same keys and choose between them inside t().
export const en = {
  "app.title": "Invoice Check",
  "app.description": "Read a supplier invoice and see what needs a human look.",

  "error.noFile": "Please choose a file to upload.",
  "error.fileType": "Only PDF, PNG or JPG files are accepted.",
  "error.fileSize": "The file is too large. The limit is 4 MB.",
  "error.rateLimit": "Too many uploads. Please wait a minute and try again.",
  "error.aiBusy": "The AI service is busy or over its quota. Please try again in a minute.",
  "error.aiFailed": "The AI service could not read this file. Please try again.",
  "error.aiBadOutput": "The AI reply was not in the expected format. Please try again or enter this invoice by hand.",
  "error.config": "The server is not set up correctly. Please tell your administrator.",
} as const;

export type MessageKey = keyof typeof en;

// Looks up a message and fills {placeholders}.
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (match, name) => String(params[name] ?? match));
}
