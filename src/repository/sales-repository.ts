import prisma from "../lib/db"
import { Prisma } from "../app/generated/prisma/client"
import NotFoundException from "../app/exceptions/not-found-exception"
import { productStock, safeSale } from "../types/sales"

type SaleRow = Prisma.SaleGetPayload<{ include: { saleItems: true } }>

function toSafeSale(sale: SaleRow): safeSale {
  return {
    saleId: sale.saleId,
    total: Number(sale.total),
    userId: sale.userId,
    createdAt: sale.createdAt,
    items: sale.saleItems.map((item) => ({
      saleItemId: item.saleItemId,
      productId: item.productId,
      unitPrice: Number(item.unitPrice),
      quantity: item.quantity,
    })),
  }
}

export class SalesRepository {
  static async createSale(saleTotal: number, products: productStock[], userId: string, tx: Prisma.TransactionClient = prisma): Promise<safeSale> {
    try {
      const sale = await tx.sale.create({
        data: {
          total: saleTotal,
          userId: userId,
          saleItems: {
            create: products,
          },
        },
        include: { saleItems: true },
      })
      return toSafeSale(sale)
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw new NotFoundException("User or product not found")
      }
      throw new Error("Failed to create sale", { cause: error })
    }
  }
}
