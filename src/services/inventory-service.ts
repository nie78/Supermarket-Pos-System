import { InventoryRepository } from "../repository/inventory-repository"
import { batchData, batchQuery, safeBatch } from "../types/inventory"
import{saleItems} from"../types/sales"
import InsufficientStockException from "../app/exceptions/insufficient-stock-exception"
import { Prisma } from "../app/generated/prisma/client"


export class InventoryService {
  static async createBatch(batch: batchData): Promise<safeBatch> {
    return await InventoryRepository.createBatch(batch)
  }

  static async getBatches(query: batchQuery): Promise<safeBatch[]> {
    return await InventoryRepository.getBatches(query.productId, query.limit, query.offset)
  }
  static async getBatchesByExpiry(query:batchQuery):Promise<safeBatch[]>{
    return await InventoryRepository.getBatchesByExpiry(query.productId,query.limit,query.offset)
  }

  static async decreaseBatches(saleItems: Array<saleItems>, tx?: Prisma.TransactionClient): Promise<void>{
    const ids= saleItems.map((item)=>item.productId)
    const batches=await InventoryRepository.getAvailableBatchesByProductIds(ids,tx)
    for(const saleItem of saleItems){
     const productBatches=batches.get(saleItem.productId) ?? []
     const totalStock=productBatches.reduce((sum,b)=>sum+b.quantity,0)
     if (saleItem.quantity > totalStock) {
      throw new InsufficientStockException(`Not enough stock for product ${saleItem.productId}`)
     }
     
     let remaining=saleItem.quantity;
     for(const batch of productBatches){
       if(remaining===0) break;
       if(batch.quantity===0) continue;
       const take= Math.min(batch.quantity,remaining)
       await InventoryRepository.decreaseBatches(batch.batchId,take,tx)
       batch.quantity-=take;
       remaining-=take;
     }
    }
  }
}
