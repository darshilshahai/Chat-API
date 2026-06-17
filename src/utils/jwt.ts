import jwt, { type SignOptions } from "jsonwebtoken";
import config from "@/config";
import { JwtPayload } from "@/types";

export const signToken = (payload: JwtPayload) => {
  return jwt.sign(payload, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    algorithm: "HS256",
  });
};

export const verifyToken = (token: string): JwtPayload => {
  const payload = jwt.verify(token, config.JWT_SECRET, {
    algorithms: ["HS256"],
  });

  if (typeof payload === "string") {
    throw new Error("Invalid token payload");
  }

  return payload as JwtPayload;
};