import { compareSync,hashSync } from "bcrypt";
import { CreateUserInput } from "../validation/user";
import { getPrisma } from "../lib/prisma";

function signUpService(data: CreateUserInput) {
    const hashedPassword = hashSync(data.password,10)
    return getPrisma().user.create({data:{userName:data.username,password:hashedPassword}})
}
function logInService() {}

export { signUpService, logInService };
