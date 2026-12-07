// Where the Express API runs, seen from the Next.js server
// (server components, and the /api rewrite in next.config.ts).
// Docker Compose sets API_INTERNAL_URL=http://server:7000/api.
// Without it: Render in production, the local server in development.
export const API_INTERNAL_URL =
  process.env.API_INTERNAL_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://recipe-organizer.onrender.com/api"
    : "http://localhost:7000/api");
