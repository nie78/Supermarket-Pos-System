import { UserService } from "@/src/services/user-service";
import { createUserSchema } from "@/src/types/user";
import { NextRequest, NextResponse } from "next/server";
import UniqueException from "../../exceptions/unique-exception";


export async function POST(request:NextRequest){
    const body= await request.json().catch(()=>null)
    const ParsedData= createUserSchema.safeParse(body)
    if(!ParsedData.success){
        return NextResponse.json({error:ParsedData.error.issues},{status:400})
    }

    try{
        const user=await UserService.createUser(ParsedData.data)
        return NextResponse.json(user,{status:201})
    }catch(error){
        if(error instanceof UniqueException){
            return NextResponse.json({error:error.message},{status:409})
        }
        console.error(error)
        return NextResponse.json({error:"Internal server error"},{status:500})
    }
}
