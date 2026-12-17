import { NextFunction, RequestHandler, Response } from "express";
import { AuthRequest } from "../types";

type Handler = (req: AuthRequest, res: Response, next: NextFunction) => Promise<unknown>;

export const asyncHandler =
  (fn: Handler): RequestHandler =>
  (req, res, next) => {
    fn(req as AuthRequest, res, next).catch(next);
  };
