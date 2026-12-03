import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let status_code = 500;
  let message = "Internal Server Error";

  if (err instanceof AppError) {
    status_code = err.statusCode;
    message = err.message;
  } else if (err?.code === "23505") {
    // postgreSQL unique violation
    status_code = 409;
    message = "Duplicate entry already exists";
  } else if (
    err?.code === "22P02" ||
    err?.code === "23514" ||
    err?.code === "23502" ||
    err?.code === "22007"
  ) {
    status_code = 400;
    message = "Invalid input data";
  }

  if (err instanceof AppError && err.errors) {
    res.status(status_code).json({
      success: false,
      message,
      errors: err.errors,
    });
    return;
  }

  res.status(status_code).json({
    success: false,
    message,
  });
};

export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
};
