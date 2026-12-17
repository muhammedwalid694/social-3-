import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../../config/env";
import { User } from "../../models/user.model";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";

export const signupSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const signToken = (id: string) => jwt.sign({ id }, env.JWT_SECRET, { expiresIn: "7d" });

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) throw new AppError("Email already exists", 409);

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({
    success: true,
    data: { id: user.id, name: user.name, email: user.email },
    token: signToken(user.id),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError("Invalid email or password", 401);
  }
  res.json({ success: true, token: signToken(user.id) });
});
