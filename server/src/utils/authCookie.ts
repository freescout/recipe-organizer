import { Request, Response, CookieOptions } from "express";
import jwt from "jsonwebtoken";

// Name of the cookie that holds the JWT
export const AUTH_COOKIE = "token";

// httpOnly: JavaScript in the page can't read the cookie (protects the token from XSS)
// secure: only sent over HTTPS (off in development, where we use http://localhost)
// sameSite "lax": not sent with requests started by other sites (CSRF protection).
//   Works because the client calls the API through its own domain (Next.js rewrites).
const baseOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
});

// Store the JWT in a cookie that expires when the token does
export const setAuthCookie = (res: Response, token: string): void => {
  const decoded = jwt.decode(token) as { exp?: number } | null;
  res.cookie(AUTH_COOKIE, token, {
    ...baseOptions(),
    ...(decoded?.exp && { expires: new Date(decoded.exp * 1000) }),
  });
};

// Delete the cookie: the browser only removes it if the options
// (path, sameSite, secure...) match the ones used to set it
export const clearAuthCookie = (res: Response): void => {
  res.clearCookie(AUTH_COOKIE, baseOptions());
};

// The token sent with a request: the Authorization header first
// (Swagger UI, API clients), otherwise the cookie (the browser app)
export const getTokenFromRequest = (req: Request): string | undefined => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }
  return req.cookies?.[AUTH_COOKIE];
};
