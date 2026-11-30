import prisma from "../lib/db"
import { CreateUserData, UserSafe } from "../types/user";
import { Prisma } from "../app/generated/prisma/client"
import UniqueException from "../app/exceptions/unique-exception";

type UserRow= Prisma.UserGetPayload<object>
function toSafeUser(user:UserRow):UserSafe {
  return{
    userId:user.userId,
    name:user.name,
    email:user.email,
    username:user.username,
    role:user.role,
    createdAt:user.createdAt
  }
}


class UserRepository{
    static async findUserByEmail(email: string) {

     const user = await prisma.user.findUnique({
        where: { email }

     })

     return user;
    }

    static async createUser(User:CreateUserData):Promise<UserSafe>{
        try{
        const user= await prisma.user.create({
            data:{
                name:User.name,
                email:User.email,
                username:User.username,
                passwordHash:User.passwordHash,
                role:User.role
            },
        })
        return toSafeUser(user)
        
    }catch(error){
        if(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"){
            throw new UniqueException("User already exists")
        }
        throw new Error ("Failed to create a user", { cause: error })
    }
}
}

export default UserRepository;
