import { RequestHandler } from "express";
import { isValidObjectId } from "mongoose";
import { ZodSchema } from "zod";
import { AppError } from "../utils/AppError";

export const validate =
  (schema: ZodSchema): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const msg = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(msg, 400));
    }
    req.body = result.data;
    next();
  };

// Checks that the given route params are valid Mongo ObjectIds
export const validateObjectIds =
  (...params: string[]): RequestHandler =>
  (req, _res, next) => {
    for (const p of params) {
      if (!isValidObjectId(req.params[p])) return next(new AppError(`Invalid ${p}`, 400));
    }
    next();
  };
