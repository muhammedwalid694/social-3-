import { Router } from "express";
import { validate } from "../../middlewares/validate.middleware";
import { login, loginSchema, signup, signupSchema } from "./auth.controller";

const router = Router();
router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
export default router;
