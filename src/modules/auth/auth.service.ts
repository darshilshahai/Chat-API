import bcrypt from "bcryptjs";
import { query } from "@/db";
import { signToken } from "@/utils/jwt";
import config from "@/config";
import { RegisterInput, LoginInput } from "./auth.schema";

export async function register(input: RegisterInput) {
  const { username, email, password } = input;

  const existing = await query(
    "SELECT * FROM users WHERE email = $1 OR username = $2",
    [email, username],
  );

  if (existing.rows.length > 0) {
    throw Object.assign(new Error("Email or username already taken"), {
      statusCode: 409,
    });
  }

  const hashedPassword = await bcrypt.hash(password, config.BCRYPT_ROUNDS);

  const result = await query<{ id: string; username: string }>(
    `INSERT INTO users (username, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, username`,
    [username, email, hashedPassword],
  );

  const user = result.rows[0];
  const token = signToken({ userId: user.id, username: user.username });

  return {
    token,
    username: user.username,
  };
}

export async function login(input: LoginInput) {
  const { email, password } = input;

  const result = await query<{
    id: string;
    username: string;
    password_hash: string;
  }>("SELECT id, username, password_hash FROM users WHERE email = $1", [email]);

  const user = result.rows[0];

  // Same error for "user not found" and "wrong password" — intentional
  const isValid = user && (await bcrypt.compare(password, user.password_hash));

  if(!isValid) {
    throw Object.assign(new Error("Invalid credentials"), {
      statusCode: 401,
    });
  }

  const token = signToken({ userId: user.id, username: user.username });

  return {
    token,
    username: user.username,
  };
}