import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import type { CreateUser, LoginUser } from "./auth.interface";

const find_user_by_email = async (email: string) => {
  const result = await pool.query(`SELECT id FROM users WHERE email=$1`, [
    email,
  ]);
  return result.rows[0];
};

const create_user_in_db = async (user_data: CreateUser) => {
  const { name, email, password, role = "attendee" } = user_data;

  const existing_user = await find_user_by_email(email);
  if (existing_user) {
    throw new AppError(409, "Email already registered");
  }

  const hashed_password = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashed_password, role],
  );

  return result.rows[0];
};

const login_user_into_db = async (user_data: LoginUser) => {
  const { email, password } = user_data;

  const user = await pool.query(
    `SELECT id, name, email, role, password FROM users WHERE email = $1`,
    [email],
  );

  if (user.rowCount === 0) {
    throw new AppError(401, "Invalid email or password");
  }
  const match_password = await bcrypt.compare(password, user.rows[0].password);
  if (!match_password) {
    throw new AppError(401, "Invalid email or password");
  }

  const user_payload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const token = jwt.sign(user_payload, env.jwt_secret as string, {
    expiresIn: env.jwt_expires_in as Exclude<
      SignOptions["expiresIn"],
      undefined
    >,
  });

  delete user.rows[0].password;
  return {
    token,
    user: user.rows[0],
  };
};

export const auth_service = {
  find_user_by_email,
  create_user_in_db,
  login_user_into_db,
};
