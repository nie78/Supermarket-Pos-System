import z from "zod";

export const SalesItemsValidationSchema= z.object({
    productId: z.coerce.number().int().positive(),
    quantity:z.number().int().positive()
})

export const SaleValidationSchema= z.object({
    items:z.array(SalesItemsValidationSchema).min(1,"Sale must have at least one item")
})

export type saleItems=z.infer<typeof SalesItemsValidationSchema>

export type productStock = {
    productId: number
    unitPrice: number
    quantity: number
}

export type safeSale = {
    saleId: number
    total: number
    userId: string
    createdAt: Date
    items: Array<productStock & { saleItemId: number }>
}



