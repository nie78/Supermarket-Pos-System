import prisma from "../lib/db"
import { Prisma } from "../app/generated/prisma/client"
import UniqueException from "../app/expections/unique-exception"
import NotFoundException from "../app/expections/not-found-exception"
import { Product, safeProduct, Barcode, productId, updatedData } from "../types/product"

type CatalogRow = Prisma.CatalogGetPayload<object>

function toSafeProduct(product: CatalogRow): safeProduct {
  return {
    id: product.productId,
    barcode: product.barcode,
    name: product.name,
    category: product.category,
    unitPrice: Number(product.unitPrice),
    minimumStockLevel: product.minimumStockLevel,
    expiryWarningPeriod: product.expiryWarningPeriod,
  }
}

export class ProductRepository {
  static async createProduct(data: Product): Promise<safeProduct> {
    try {
      const product = await prisma.catalog.create({
        data: {
          barcode: data.barcode,
          name: data.name,
          category: data.category,
          unitPrice: data.unitPrice,
          minimumStockLevel: data.minimumStockLevel,
          expiryWarningPeriod: data.expiryWarningPeriod,
        },
      })
      return toSafeProduct(product)
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new UniqueException("Barcode already exists")
      }
      throw new Error("Failed to create a product", { cause: error })
    }
  }

  static async getProduct(barcode: Barcode): Promise<safeProduct> {
    try {
      const product = await prisma.catalog.findUnique({ where: barcode })
      if (product === null) {
        throw new NotFoundException("Product not found")
      }
      return toSafeProduct(product)
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error
      throw new Error("Database error", { cause: error })
    }
  }

  static async updateProduct(id: productId, newData: updatedData): Promise<safeProduct> {
    try {
      const product = await prisma.catalog.update({
        where: id,
        data: newData,
      })
      return toSafeProduct(product)
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
        throw new NotFoundException("Product not found")
      }
      throw new Error("Failed to update product", { cause: error })
    }
  }
}
