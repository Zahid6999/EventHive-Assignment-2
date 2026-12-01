import bcrypt from "bcrypt";
import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";
import type { CreateUser } from "./auth.interface";

const create_user_in_db = async (user_data: CreateUser) => {
  const { name, email, password, role } = user_data;

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role],
    );
    return result.rows[0];
  } catch (error) {
    // 23505 = unique_violation (duplicate email)
    if ((error as { code?: string }).code === "23505") {
      throw new AppError(409, "Email already registered");
    }
    throw error;
  }
};

export const auth_service = {
  create_user_in_db,
};
