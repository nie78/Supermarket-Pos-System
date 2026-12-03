import { InventoryService } from "@/src/services/inventory-service";
import { BatchValidationSchema, BatchQuerySchema } from "@/src/types/inventory";
import { NextRequest, NextResponse } from "next/server";
import NotFoundException from "../../exceptions/not-found-exception";

export async function POST(request: NextRequest) {
    let body: unknown
    try {
        body = await request.json()
    } catch {
        return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
    }
    const ParsedData = BatchValidationSchema.safeParse(body);
    if (!ParsedData.success) {
        return NextResponse.json({ error: ParsedData.error.issues }, { status: 400 });
    }
    try{
        const createdBatch= await InventoryService.createBatch(ParsedData.data)
        return NextResponse.json({createdBatch},{status:201})
    }
    catch(error){
        if(error instanceof NotFoundException){
        return NextResponse.json({error:error.message},{status:404})
    }
    console.error(error)
    return NextResponse.json({error: "Internal server error"},{status:500})
    }
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const parsedQuery = BatchQuerySchema.safeParse({
    productId: params.get("productId") ?? undefined,
    limit: params.get("limit") ?? undefined,
    offset: params.get("offset") ?? undefined,
  })
  if (!parsedQuery.success) {
    return NextResponse.json({ error: parsedQuery.error.issues }, { status: 400 })
  }

  try {
    const batches = await InventoryService.getBatches(parsedQuery.data)
    return NextResponse.json(batches, { status: 200 })
  } catch (error: unknown) {
    if (error instanceof NotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    console.error(error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}


