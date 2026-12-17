import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models/user.model";
import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) throw new AppError("Token is required", 401);

  let payload: { id: string };
  try {
    payload = jwt.verify(header.split(" ")[1], env.JWT_SECRET) as { id: string };
  } catch {
    throw new AppError("Invalid or expired token", 401);
  }

  const user = await User.findById(payload.id).select("_id");
  if (!user) throw new AppError("User no longer exists", 401);

  req.user = { id: user.id };
  next();
});
