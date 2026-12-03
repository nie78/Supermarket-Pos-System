import { NextRequest,NextResponse } from "next/server"
import { InventoryService } from "@/src/services/inventory-service"
import { BatchQuerySchema } from "@/src/types/inventory"
import NotFoundException from "../../../exceptions/not-found-exception";


export async function GET(request:NextRequest){
    const params= request.nextUrl.searchParams
    const parsedQuery= BatchQuerySchema.safeParse({
        productId:params.get("productId")?? undefined,
        limit:params.get("limit")?? undefined,
        offset: params.get("offset") ?? undefined,
    })
     if (!parsedQuery.success) {
        return NextResponse.json({ error: parsedQuery.error.issues }, { status: 400 })
      }
    try {
    const batches = await InventoryService.getBatchesByExpiry(parsedQuery.data)
    return NextResponse.json(batches, { status: 200 })
  } catch (error: unknown) {
    if (error instanceof NotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    console.error(error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}