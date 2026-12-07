import { Request } from "express";
import { verifyToken } from "./jwt";
import { getTokenFromRequest } from "./authCookie";

export const patchUserFromToken = async (req: Request) => {
  const token = getTokenFromRequest(req);
  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      (req as any).user = decoded;
    }
  }
};
