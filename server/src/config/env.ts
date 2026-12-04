import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT) || 3001,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  DATABASE_URL: process.env.DATABASE_URL || "",
  AUTH_SECRET: process.env.AUTH_SECRET || "",
};

if (!env.DATABASE_URL) {
  throw new Error("Missing DATABASE_URL in server/.env");
}
if (!env.AUTH_SECRET) {
  throw new Error("Missing AUTH_SECRET in server/.env");
}
