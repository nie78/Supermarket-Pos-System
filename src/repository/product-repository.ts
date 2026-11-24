import prisma from "../lib/db"
import { Prisma } from "../app/generated/prisma/client"
import UniqueException from "../app/exceptions/unique-exception"
import NotFoundException from "../app/exceptions/not-found-exception"
import { Product, safeProduct, Barcode, productId, updatedData} from "../types/product"
import { saleItems, productStock } from "../types/sales"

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

  static async findProducts(saleItems: Array<saleItems>): Promise<productStock[]> {
    const ids = (saleItems.map((item) => item.productId))
    try {
      const products = await prisma.catalog.findMany({
        where: { productId: { in: ids } },
        select: { productId: true, unitPrice: true },
      })
      if (products.length !== ids.length) {
        throw new NotFoundException("Products not found")
      }

      const prices = new Map(products.map((p) => [p.productId, Number(p.unitPrice)]))
      return saleItems.map((item) => ({
        productId: item.productId,
        unitPrice: prices.get(item.productId)!,
        quantity: item.quantity,
      }))
    } catch (error: unknown) {
      if (error instanceof NotFoundException) throw error
      throw new Error("Failed to fetch products", { cause: error })
    }
  }
}