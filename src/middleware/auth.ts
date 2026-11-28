import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { getAccessTokenSecret } from "../utils/generate-access-token";
import { AppError } from "./errorhandler";

export const auth: RequestHandler = (req, res, next) => {
  const reject = () => {
    res.set("WWW-Authenticate", "Bearer");
    next(new AppError(401, "Valid Bearer access token required"));
  };

  const token = /^Bearer[ \t]+(\S+)$/i.exec(req.get("Authorization") ?? "")?.[1];
  if (!token) return reject();

  jwt.verify(token, getAccessTokenSecret(), { algorithms: ["HS256"] }, (error, claims) => {
    if (error && !(error instanceof jwt.JsonWebTokenError)) return next(error);
    if (error || typeof claims !== "object" || typeof claims.exp !== "number") return reject();

    const userId = Number(claims.sub);
    if (typeof claims.sub !== "string" || !/^[1-9]\d*$/.test(claims.sub) || userId > 2147483647) {
      return reject();
    }

    res.locals.userId = userId;
    next();
  });
};
