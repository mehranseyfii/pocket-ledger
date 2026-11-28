import { Router } from "express";
import { logIn, profile, signUp } from "../controllers/user";
import { validateBody } from "../middleware/validate-body";
import { createUserSchema, loginUserSchema } from "../validation/user";
import { auth } from "../middleware/auth";

const router = Router();

router.post("/signup", validateBody(createUserSchema), signUp);
router.post("/login", validateBody(loginUserSchema), logIn);
router.get("/profile", auth, profile);

export default router;
