import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AppError } from "../utils/AppError";

export const auth = (...roles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth_header = req.headers.authorization;

      if (!auth_header) {
        throw new AppError(401, "Unauthorized access");
      }

      const token = auth_header.startsWith("Bearer ")
        ? auth_header.split(" ")[1]
        : auth_header;

      if (!token) {
        throw new AppError(401, "Unauthorized access");
      }

      let decoded: { id: number; role: string };
      try {
        decoded = jwt.verify(token, env.jwt_secret as string) as {
          id: number;
          role: string;
        };
      } catch (err) {
        throw new AppError(401, "Invalid or expired token");
      }

      req.user = decoded;

      if (roles.length > 0 && !roles.includes(decoded.role)) {
        throw new AppError(403, "Forbidden: insufficient permissions");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
