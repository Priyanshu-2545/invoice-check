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
  "error.badRequest": "The invoice details were not in the expected format.",
  "error.database": "Could not reach the invoice records, so duplicates cannot be checked. Do not approve yet.",
  "error.fixDates": "Fix the dates (YYYY-MM-DD) before approving.",
  "error.mustReview": "Checks did not all pass. Review the flagged items and tick the box before approving.",
  "error.alreadyApproved": "This invoice has just been approved already. Do not approve it again.",

  "field.vendor_name": "Vendor",
  "field.invoice_number": "Invoice number",
  "field.issue_date": "Issue date",
  "field.due_date": "Due date",
  "field.currency": "Currency",
  "field.subtotal": "Subtotal",
  "field.tax": "Tax",
  "field.total": "Total",
  "value.unknown": "not known",

  "reason.missing": "{field} is missing.",
  "reason.noLineAmount": "Line {row} has no amount, so the sums cannot be checked.",
  "reason.noSubtotal": "No subtotal was found, so the sums cannot be checked.",
  "reason.noLines": "No line items were found, so the subtotal cannot be checked.",
  "reason.noTax": "No tax figure was found, so the total cannot be checked. If there is no tax, enter 0.",
  "reason.lineMismatch": "Line {row}: quantity x unit price is {expected}, but the line says {actual}.",
  "reason.subtotalMismatch": "The line items add up to {expected}, but the subtotal says {actual}.",
  "reason.totalMismatch": "Subtotal plus tax is {expected}, but the total says {actual}.",
  "reason.invalidDate": "{field} is not a real date in YYYY-MM-DD form.",
  "reason.futureDate": "The issue date is in the future.",
  "reason.tooOld": "The invoice is more than {years} years old.",
  "reason.dueBeforeIssue": "The due date is before the issue date.",
  "reason.lowConfidence": "The AI was not sure about {field}. Check it against the document.",
  "reason.duplicateFile": "This exact file was already approved (vendor {vendor}, invoice {number}).",
  "reason.duplicateNumber": "Invoice {number} from {vendor} was already approved.",
  "reason.duplicateAmountDate": "{vendor} already has an approved invoice with this total and issue date (invoice {number}).",
} as const;

export type MessageKey = keyof typeof en;

// Looks up a message and fills {placeholders}.
export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (match, name) => String(params[name] ?? match));
}
