import { NextRequest, NextResponse } from "next/server"
import { SaleValidationSchema } from "@/src/types/sales"
import { UserValidationSchema } from "@/src/types/user"
import { SalesService } from "@/src/services/sales-service"
import NotFoundException from "../../exceptions/not-found-exception"
import InsufficientStockException from "../../exceptions/insufficient-stock-exception"

export async function POST(request: NextRequest) {
  // the userId validation will be changed after authentication and authorization
  const id = request.nextUrl.searchParams.get("userId")
  const parsedId = UserValidationSchema.safeParse({ userId: id })
  if (!parsedId.success) {
    return NextResponse.json({ error: parsedId.error.issues }, { status: 400 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  // quantity of zero or less is rejected here (quantity is .positive())
  const parsedData = SaleValidationSchema.safeParse(body)
  if (!parsedData.success) {
    return NextResponse.json({ error: parsedData.error.issues }, { status: 400 })
  }

  try {
    const sale = await SalesService.createSale(parsedData.data.items, parsedId.data.userId)
    return NextResponse.json(sale, { status: 201 })
  } catch (error: unknown) {
    if (error instanceof NotFoundException) {
      return NextResponse.json({ error: error.message }, { status: 404 })
    }
    if (error instanceof InsufficientStockException) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }
    console.error(error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
