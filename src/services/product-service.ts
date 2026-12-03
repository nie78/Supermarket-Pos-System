import { ProductRepository } from "../repository/product-repository"
import { Product, safeProduct, Barcode, productId, updatedData } from "../types/product"
import { saleItems, productStock } from "../types/sales"

export class ProductService {
  static async createProduct(data: Product): Promise<safeProduct> {
    return await ProductRepository.createProduct(data)
  }

  static async getProduct(barcode: Barcode): Promise<safeProduct> {
    return await ProductRepository.getProduct(barcode)
  }

  static async updateProduct(id: productId, newData: updatedData): Promise<safeProduct> {
    return await ProductRepository.updateProduct(id, newData)
  }

  static async findProducts(items: Array<saleItems>): Promise<productStock[]> {
    return await ProductRepository.findProducts(items)
  }
}
