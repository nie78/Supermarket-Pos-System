import { SignOptions } from "jsonwebtoken"

const secretKey = process.env.SECRET_KEY
if (!secretKey) {
    throw new Error("SECRET_KEY is not set in .env")
}

export default{
    auth:{
        secretKey,
        tokenExpiration:(process.env.TOKEN_EXPIRATION ||"1h" )as SignOptions["expiresIn"]
    }
}
