import z from "zod"

 export const ProductValidationSchema= z.object({
 barcode:z.string().min(6).max(13).regex(/^\d+$/),
 name:z.string().min(3),
 category:z.string().trim().min(1),
 unitPrice:z.number().positive().refine((uintPrice)=> Number.isInteger(uintPrice*100),{ message: "Price must have at most two decimal places" }),
 minimumStockLevel:z.number().int().positive(),
 expiryWarningPeriod:z.number().int().positive()

 
 

})

 export type Product= z.infer<typeof ProductValidationSchema>
 export type safeProduct={id:number}&Product


 export const BarcodeValidationSchema=z.object({
    barcode:z.string().min(6).max(13).regex(/^\d+$/)
 })
 export type Barcode=z.infer<typeof BarcodeValidationSchema>


 export const UpdateProductSchema=z.object({
    unitPrice: z.number().positive().optional(),
    minimumStockLevel: z.number().int().min(0).optional(),
    expiryWarningPeriod: z.number().int().min(0).optional(),

 })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Send at least one field to update",
  })

export const ProductIDSchema=z.object({
    productId: z.coerce.number().int().positive()
})

export type productId= z.infer<typeof ProductIDSchema>
export type updatedData= z.infer<typeof UpdateProductSchema>
