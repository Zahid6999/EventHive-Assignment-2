import { AppError, type FieldError } from "../../utils/AppError";
import type { CreateUser } from "./auth.interface";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validate_signup = (body: unknown): CreateUser => {
  const data = (body ?? {}) as Record<string, unknown>;
  const errors: FieldError[] = [];

  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";

  if (!name) errors.push({ field: "name", message: "Name is required" });

  if (!email) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!EMAIL_REGEX.test(email)) {
    errors.push({ field: "email", message: "Invalid email format" });
  }

  if (!password) {
    errors.push({ field: "password", message: "Password is required" });
  } else if (password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters",
    });
  }

  // role is optional: defaults to attendee
  let role: CreateUser["role"] = "attendee";
  if (data.role !== undefined) {
    if (data.role === "attendee" || data.role === "organizer") {
      role = data.role;
    } else {
      errors.push({
        field: "role",
        message: "Role must be either attendee or organizer",
      });
    }
  }

  if (errors.length > 0) {
    throw new AppError(400, "Validation Error", errors);
  }

  return { name, email, password, role };
};
