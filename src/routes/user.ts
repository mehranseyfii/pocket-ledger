import { Router } from "express";
import { logIn, signUp } from "../controllers/user";

const router = Router();


router.post('/signup',signUp)
router.post('/login',logIn)
// router.get('/profile')

export default router;
