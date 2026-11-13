import { NextRequest,NextResponse } from "next/server"
import { BarcodeValidationSchema, ProductValidationSchema, ProductIDSchema, UpdateProductSchema } from "@/src/types/product"
import { ProductService } from "@/src/services/product-service"
import UniqueException from "../../expections/unique-exception"
import NotFoundException from "../../expections/not-found-exception"







export async function POST(request:NextRequest){
   const body= await request.json()
   const ParsedData= await ProductValidationSchema.safeParse(body)
  if(!ParsedData.success){
    return NextResponse.json({error:ParsedData.error.issues},{status:400})
  }
try{
    const createProduct= await ProductService.createProduct(ParsedData.data)
    console.log("Created product:", createProduct)
 
   return NextResponse.json({createProduct},{status:201})
} catch(error:any){

    if(error instanceof UniqueException){
        console.log("Error:", error)
        return NextResponse.json({error:error.message},{status:409})
    }
    console.error(error)
    return NextResponse.json({error: "Internal server error"},{status:500})

}

}




export async function  GET(request:NextRequest){
      const barcode = request.nextUrl.searchParams.get("barcode")
    const ParsedData= await BarcodeValidationSchema.safeParse({barcode})
    if(!ParsedData.success){
        return NextResponse.json({error:ParsedData.error.issues},{status:400})
    }
    try{

    const product = await ProductService.getProduct(ParsedData.data)
    return NextResponse.json({ product }, { status: 200 })
  } catch (error:any) {
    if (error instanceof NotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    console.error(error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}


export async function PATCH(request: NextRequest) {
  const productId = request.nextUrl.searchParams.get("productId")
  const parsedId = ProductIDSchema.safeParse({ productId })
  if (!parsedId.success) {
    return NextResponse.json({ error: parsedId.error.issues }, { status: 400 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const parsedBody = UpdateProductSchema.safeParse(body)
  if (!parsedBody.success) {
    return NextResponse.json({ error: parsedBody.error.issues }, { status: 400 })
  }

  try {
    const product = await ProductService.updateProduct(parsedId.data, parsedBody.data)
    return NextResponse.json({ product }, { status: 200 })
  } catch (error: unknown) {
    if (error instanceof NotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    console.error(error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
