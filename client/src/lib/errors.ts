import axios from "axios";

// Turn an API error into a message we can show to the user.
// Handles both error formats of our server: { message } and
// { message, errors: [...] } (Mongoose validation errors).
export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
      return data.errors.join(". ");
    }
    if (typeof data?.message === "string") return data.message;
  }
  return fallback;
}
