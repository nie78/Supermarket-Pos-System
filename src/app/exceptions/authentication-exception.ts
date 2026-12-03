import { HttpException } from "./http-exception";

export class AuthenticationException extends HttpException{
    constructor(message:string){
        super(message,401)
        this.name="AuthenticationException"
    }
}



export class TokenExpiredException extends AuthenticationException{
    constructor(){
    super("Token expired")
    this.name="TokenExpiredException"
}}


export class InvalidTokenException extends AuthenticationException{
    constructor(){
        super("Token is invalid")
        this.name="InvalidTokenException"
    }
}