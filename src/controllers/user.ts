import { Request, Response } from "express";
import { signUpService } from "../services/user";

const signUp = async(req: Request, res: Response) => {
  const data = await signUpService(req.body)
  const statusCode = 201;
  res.json({
    data,
    message: "success",
    statusCode,
  });
};

const logIn = (req: Request, res: Response) => {
  const statusCode = 200;
  res.json({
    data: null,
    message: "success",
    statusCode,
  });
};

export{
    signUp,
    logIn
}
