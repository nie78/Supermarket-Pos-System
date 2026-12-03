import { LoginValidationSchema } from "@/src/types/user"
import { NextRequest, NextResponse } from "next/server"
import { AuthenticationService } from "@/src/services/authentication-service"
import { AuthenticationException } from "../../exceptions/authentication-exception"
import NotFoundException from "../../exceptions/not-found-exception"


export async function POST(request:NextRequest){

   const body=await request.json().catch(()=>null)
   const ParsedData= LoginValidationSchema.safeParse(body)
   if(!ParsedData.success){
      return NextResponse.json({error:ParsedData.error.issues},{status:400})
   }
   try{
    const token = await AuthenticationService.login(ParsedData.data.email,ParsedData.data.password)
   return NextResponse.json({message:"Login Successfully",token:token},{status:200})

}

   catch(error){
      if(error instanceof NotFoundException){
        return NextResponse.json({error:error.message},{status:404})
      }
      console.error(error)
      return NextResponse.json({error:"Internal Server error"}, {status:500})
   }
}
