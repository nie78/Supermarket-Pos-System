import { ProductService } from "./product-service"
import { saleItems, safeSale, SaleReportQuery } from "../types/sales"
import { db } from "../lib/db";
import { InventoryService } from "./inventory-service";
import { SalesRepository } from "../repository/sales-repository";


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


static getDateRange(period:"day"|"month"|"year"|"custom"="month",month?:number,year?:number,day?:Date,startDate?:Date,endDate?:Date){
            
        switch(period){
            case "day": 
                if(!day) throw new Error("Invalid date")
                else{
                    startDate=new Date(day.getFullYear(),day.getMonth(),day.getDate())
                    endDate=new Date(day.getFullYear(),day.getMonth(),day.getDate()+1)
                    return {startDate,endDate}
                }
            case "month":
                    const today= new Date()
                     
                    const currentMonth= month?? today.getMonth()
                    const currentYear=year?? today.getFullYear()

                   
                     if(currentMonth<1|| currentMonth>12){
                        throw new Error("the month should be between 1 and 12 ")
                     }
                     startDate=new Date(currentYear,currentMonth - 1,1)
                     endDate=new Date(currentYear,currentMonth,1)
                     return{startDate,endDate}
                
            case "year": {
                 if (year === undefined) {
                throw new Error("Year is required.");
              }

              const startDate = new Date(year, 0, 1);
              const endDate = new Date(year + 1, 0, 1);
               return { startDate, endDate };
              }

            case "custom": {
            if (!startDate || !endDate) {
                throw new Error("Start date and end date are required.");
            }

            const start = new Date(startDate.getFullYear(),startDate.getMonth(),startDate.getDate());

            const end = new Date(endDate.getFullYear(),endDate.getMonth(),endDate.getDate() + 1);

            return { startDate: start, endDate: end };
        }


                
       }
    }
       

    }