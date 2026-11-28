import { Router } from "express";
import { logIn, signUp } from "../controllers/user";
import { validateBody } from "../middleware/validate-body";
import { createUserSchema, loginUserSchema } from "../validation/user";

const router = Router();


router.post('/signup', validateBody(createUserSchema), signUp);
router.post('/login', validateBody(loginUserSchema), logIn);
// router.get('/profile')

export default router;
