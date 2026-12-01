import type { Request, Response } from "express";
import { auth_service } from "./auth.service";
import { validate_signup } from "./auth.validation";

// Express 5 forwards errors thrown in async handlers to the error middleware.
const create_user = async (req: Request, res: Response) => {
  const user_data = validate_signup(req.body);
  const user = await auth_service.create_user_in_db(user_data);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

export const auth_controller = {
  create_user,
};
