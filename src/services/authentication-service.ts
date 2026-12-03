import jwt, { JsonWebTokenError } from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import config from '../config'
import { TokenPayload } from '../types/authentication';
import { AuthenticationException, InvalidTokenException, TokenExpiredException } from '../app/exceptions/authentication-exception';
import { UserService } from "@/src/services/user-service";
import bcrypt from "bcrypt";
import NotFoundException from '../app/exceptions/not-found-exception';


export class AuthenticationService{

  constructor(
    private secretKey = config.auth.secretKey,
    private tokenExpiration = config.auth.tokenExpiration){}
  

  

  generateToken(userId:string):string{
    return jwt.sign({userId},this.secretKey,{expiresIn:this.tokenExpiration})
  }

  verifyToken(token:string):TokenPayload{
    try{
    return jwt.verify(token,this.secretKey) as TokenPayload
  }catch(error){
    if(error instanceof jwt.TokenExpiredError){
      throw new TokenExpiredException
    }
    if(error instanceof jwt.JsonWebTokenError){
      throw new InvalidTokenException
  }
  throw new Error("Token verification failed")
  }
  }

 static async login(email:string,password:string){// here i forgot to put the async so the await will not work properly as possible
   const user= await UserService.findUserByEmail(email)
       
    if (!user || !(await bcrypt.compare(password, user.passwordHash))){// here bcrypt here is from the library that have functions compare plain password with the password of the user
      throw new NotFoundException("Invalid email or password")
 }
    const token = new AuthenticationService().generateToken(user.userId)
    // generate refresh token 
    // set access token to the cookie
    //set refresh to the cookie 
     return token
}


}
