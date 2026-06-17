import { Request, Response, NextFunction } from "express";
import * as authService from "./auth.service";
import {
  RegisterInput,
  LoginInput,
  registerSchema,
  loginSchema,
} from "./auth.schema";

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = registerSchema.parse(req.body as RegisterInput);
    const result = await authService.register(input);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.login(req.body as LoginInput);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
