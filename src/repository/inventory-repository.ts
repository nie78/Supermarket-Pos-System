import prisma from "../lib/db"
import { Prisma } from "../app/generated/prisma/client"
import NotFoundException from "../app/exceptions/not-found-exception"
import InsufficientStockException from "../app/exceptions/insufficient-stock-exception"
import { batchData, safeBatch} from "../types/inventory"

type InventoryRow = Prisma.InventoryGetPayload<object>

function toSafeBatch(batch: InventoryRow): safeBatch {
  return {
    batchId: batch.batchId,
    productId: batch.productId,
    quantity: batch.quantity,
    unitsPerBox: batch.unitsPerBox,
    expirationDate: batch.expirationDate,
    createdAt: batch.createdAt,
  }
}



export class InventoryRepository {
  static async createBatch(data: batchData): Promise<safeBatch> {
    try {
      const batch = await prisma.inventory.create({
        data: {
          productId: data.productId,
          quantity: data.quantity,
          unitsPerBox: data.unitsPerBox,
          expirationDate: data.expirationDate,
        },
      })
      return toSafeBatch(batch)
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw new NotFoundException("Product not found")
      }
      throw new Error("Failed to create a batch", { cause: error })
    }
  }

  static async getBatches(productId: number | undefined,limit?: number,offset?: number): Promise<safeBatch[]> {
    try {
      if (productId !== undefined) {
        const product = await prisma.catalog.findUnique({
          where: { productId },
          select: { productId: true },
        })
        if (product === null) {
          throw new NotFoundException("Product not found")
        }
      }

      const batches = await prisma.inventory.findMany({
        where: productId !== undefined ? { productId } : undefined,
        orderBy: { batchId: "asc" },
        take: limit,
        skip: offset,
      })
      return batches.map(toSafeBatch)
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error
      throw new Error("Failed to fetch batches", { cause: error })
    }
  }
  static async getBatchesByExpiry(productId:number | undefined, limit?:number, offset?:number): Promise<safeBatch[]>{
    try {
      if (productId !== undefined) {
      const product = await prisma.catalog.findUnique({
        where: { productId },
        select: { productId: true },
      })
      if (product === null) {
        throw new NotFoundException("Product not found")
      }
    }

    const batches = await prisma.inventory.findMany({
      where: {
        quantity: { gt: 0 },
        ...(productId !== undefined && { productId }),
      },
      orderBy: [{ expirationDate: "asc" }, { batchId: "asc" }],
      take: limit,
      skip: offset,
    })
    return batches.map(toSafeBatch)
  } catch (error: unknown) {
    if (error instanceof NotFoundException) throw error
    throw new Error("Failed to fetch batches", { cause: error })
  }
}
 static async getAvailableBatchesByProductIds(id:Array<number>, tx: Prisma.TransactionClient = prisma){

  const Batches= await tx.inventory.findMany({
    where:{
      productId:{in:id},
      quantity:{gt:0},
      expirationDate:{gt:new Date()}
    },
    orderBy:[{expirationDate:"asc"},{batchId:"asc"}]
       
    
  })
  const map = new Map<number,typeof Batches>();
  for(const batch of Batches){
     const list = map.get(batch.productId) ?? []
     list.push(batch)
     map.set(batch.productId,list)

  }
  return map

 
}


static async decreaseBatches(batchId: number, amount: number, tx: Prisma.TransactionClient = prisma): Promise<void> {
  try {
    const result = await tx.inventory.updateMany({
      where: { batchId, quantity: { gte: amount } },
      data: { quantity: { decrement: amount } },
    })
    if (result.count === 0) {
      throw new InsufficientStockException(`Batch ${batchId} does not have ${amount} units in stock`)
    }
  } catch (error: unknown) {
    if (error instanceof InsufficientStockException) throw error
    throw new Error("Failed to decrease batch quantity", { cause: error })
  }
}






}