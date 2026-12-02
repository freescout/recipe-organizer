import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/env";

const EXPIRATION_TIME = process.env.JWT_EXPIRES_IN || "1h";

export interface Payload {
  id: string;
  email: string;
}

export const generateToken = (payload: Payload): string => {
  const options: jwt.SignOptions = {
    expiresIn: EXPIRATION_TIME as any,
  };
  return jwt.sign(payload, getJwtSecret(), options);
};

export const verifyToken = (token: string): Payload | null => {
  try {
    return jwt.verify(token, getJwtSecret()) as Payload;
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
};
