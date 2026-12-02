// Environment variables the server can't run without.
// Checked once at startup (index.ts): better to refuse to start
// than to run with a missing secret or no database.
export const REQUIRED_ENV_VARS = [
  "MONGO_URI",
  "JWT_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
] as const;

// Names of the required variables that are missing or empty
export function missingEnvVars(env: NodeJS.ProcessEnv = process.env): string[] {
  return REQUIRED_ENV_VARS.filter((name) => !env[name]?.trim());
}

// Read the JWT secret when it's needed, never fall back to a default:
// a known default would let anyone sign valid tokens
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return secret;
}
