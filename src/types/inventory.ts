import z from "zod"

export const BatchValidationSchema= z.object({
    productId: z.coerce.number().int().positive(),
    quantity:z.number().int().positive(),
    unitsPerBox:z.number().int().positive(),
    expirationDate: z.coerce.date().refine((d) => d > new Date(), {
      message: "Expiration date must be in the future"}),

}).strict()

export type batchData= z.infer<typeof BatchValidationSchema>
export type safeBatch = batchData & { batchId: number; createdAt: Date }


export const BatchQuerySchema = z.object({
  productId: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
})

export type batchQuery = z.infer<typeof BatchQuerySchema>



