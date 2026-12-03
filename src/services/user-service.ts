import UserRepository from "../repository/user-repository";
import { UserQuery } from "../types/user";
import { hash } from "../utils/hashPassword";


export class UserService{
    static async findUserByEmail(email: string){
        return await UserRepository.findUserByEmail(email)
    }
    static async createUser(userQuery:UserQuery){
        const { password, ...rest } = userQuery
        const passwordHash = await hash(password)
        return await UserRepository.createUser({ ...rest, passwordHash })
    }
}
