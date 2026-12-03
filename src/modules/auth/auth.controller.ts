import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../utils/AppError";
import { auth_service } from "./auth.service";

const create_user = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role } = req.body ?? {};

    if (!name || !email || !password) {
      throw new AppError(400, "Name, email, and password are required");
    }

    if (role && role !== "attendee" && role !== "organizer") {
      throw new AppError(400, "Role must be either attendee or organizer");
    }

    const result = await auth_service.create_user_in_db(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login_user = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
      throw new AppError(400, "Email and password are required");
    }

    const result = await auth_service.login_user_into_db(req.body);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const auth_controller = {
  create_user,
  login_user,
};
