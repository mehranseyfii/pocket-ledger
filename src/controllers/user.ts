import { Request, Response } from "express";

const signUp = (req: Request, res: Response) => {
  const statusCode = 201;
  res.json({
    data: null,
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
