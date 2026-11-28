import { compare, hash } from "bcrypt";
import type { CreateUserInput } from "../validation/user";
import { getPrisma } from "../lib/prisma";
import { AppError } from "../middleware/errorhandler";
import { generateAccessToken } from "../utils/generate-access-token";

async function signUpService(data: CreateUserInput) {
  const hashedPassword = await hash(data.password, 10);
  return getPrisma().user.create({
    data: { userName: data.username, password: hashedPassword },
    omit: { password: true },
  });
}

async function logInService(data: CreateUserInput) {
  const existUser = await getPrisma().user.findUnique({ where: { userName: data.username } });
  if (!existUser || !(await compare(data.password, existUser.password))) {
    throw new AppError(401, "username or password is incorrect");
  }
  return generateAccessToken(existUser.id);
}

function profileService(id: number) {
  return getPrisma().user.findUniqueOrThrow({
    where: { id },
    omit: { password: true },
    include: { expenses: { orderBy: { date: "asc" } } },
  });
}

export { signUpService, logInService, profileService };
