// Shared by the browser and the server, so it must stay free of server code.
// Vercel rejects request bodies over 4.5 MB, so we stop at 4 MB.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
