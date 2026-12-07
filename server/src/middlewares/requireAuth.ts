import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthPayload } from "../types/express";
import { getJwtSecret } from "../config/env";
import { getTokenFromRequest } from "../utils/authCookie";

export const requireAuth = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  // Bearer header (Swagger, API clients) or httpOnly cookie (browser app)
  const token = getTokenFromRequest(req);
  if (!token) {
    res.status(401).json({ message: "Missing or invalid token" });
    return;
  }
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthPayload;
    req.user = decoded;
    next();
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("JWT error:", error);
    }
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }
};
