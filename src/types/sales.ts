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



const SaleReportSchemaValidation=z.object({
    period: z.enum(["day", "month", "year", "custom"]),
    month:z.coerce.number().int().min(1).max(12).optional(),
    year:z.coerce.number().int().min(2000).optional(),
    date:z.iso.date().optional(),
    startDate:z.iso.date().optional(),
    endDate:z.iso.date().optional(),
}).refine((data) =>
  !data.startDate || !data.endDate || data.startDate <= data.endDate,{message:"End date must be greater than or equal to start date."}
)

export type SaleReportQuery = z.infer<typeof SaleReportSchemaValidation>;