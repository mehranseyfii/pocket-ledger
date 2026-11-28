import { Request, Response } from "express";
import { logInService, profileService, signUpService } from "../services/user";

const signUp = async (req: Request, res: Response) => {
  const data = await signUpService(req.body);
  const statusCode = 201;
  res.status(statusCode).json({
    data,
    message: "success",
    statusCode,
  });
};

const logIn = async (req: Request, res: Response) => {
  const accessToken = await logInService(req.body);
  const statusCode = 200;
  res.json({
    accessToken,
    message: "success",
    statusCode,
  });
};

const profile = async (req: Request, res: Response) => {
  const data = await profileService(res.locals.userId);
  const statusCode = 200;
  res.json({
    data,
    message: "success",
    statusCode,
  });
};

export { signUp, logIn, profile };
