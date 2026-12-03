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
  let errors: { field: string; message: string }[] | undefined = undefined;

  if (err instanceof AppError) {
    status_code = err.statusCode;
    message = err.message;
    errors = err.errors;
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

  const response_body: {
    success: boolean;
    message: string;
    errors?: { field: string; message: string }[];
  } = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    response_body.errors = errors;
  }

  res.status(status_code).json(response_body);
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
