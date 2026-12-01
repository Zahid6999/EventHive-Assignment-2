import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

export const env = {
  port: Number(process.env.PORT) || 5000,
  database_url: process.env.DATABASE_URL as string,
};
