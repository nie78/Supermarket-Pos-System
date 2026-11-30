import { ProductService } from "./product-service"
import { saleItems, safeSale, SaleReportQuery } from "../types/sales"
import { db } from "../lib/db";
import { InventoryService } from "./inventory-service";
import { SalesRepository } from "../repository/sales-repository";
import { start } from "repl";


export class SalesService{
    static calculateTotal(items: Array<{ unitPrice: number; quantity: number }>):number{
     
    let totalSum: number = 0
   for(const item of items){
    totalSum+=Math.round(item.unitPrice * 100) *item.quantity
   }
   return totalSum/100;
    }




    static async createSale(cart:Array<saleItems>,userId:string):Promise<safeSale>{
       // merging the duplicate product ids
       const merged= new Map<number,number>()
       for(const item of cart ){
        const current = merged.get(item.productId)?? 0
        merged.set(item.productId,item.quantity+current)
       }
       const mergedItems = Array.from(merged, ([productId, quantity]) => ({ productId, quantity }));
       const items = await ProductService.findProducts(mergedItems);
       const total= SalesService.calculateTotal(items)
       return await db.$transaction(async (tx) =>{
        await InventoryService.decreaseBatches(items,tx)
        return await  SalesRepository.createSale(total,items,userId,tx)
       })
    }



       

    }