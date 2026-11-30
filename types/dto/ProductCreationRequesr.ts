import {z} from "zod";

export const ProductCreationRequestSchema = z.object({
  sku: z.string().max(50,"SKU must be less than 45 characters"),
    name: z.string().max(50,"Name must be less than 50 characters"),
    alertName: z.array(z.string()).max(10,"Alert names must be less than 10").optional().default([]),
    description: z.string().max(500,"Description must be less than 500 characters"),
    stock: z.number().int().min(0,"Stock must be a positive integer").max(1000000,"Stock must be less than 1,000,000"),
    status: z.enum(["ACTIVE","INACTIVE","DISCONTINUED"],"Status must be one of ACTIVE, INACTIVE, DISCONTINUED").default("ACTIVE"),
    price:z.number().min(0),
    compareAtPrice:z.number().min(0).optional(),
    brand:z.string().max(100,"must be less than 100 characters").optional(),
    model:z.string().max(100,"must be less than 100 characters").optional(),
    media:z.array(z.object({
        url:z.url(),
        type:z.enum(["IMAGE" ,"VIDEO", "AUDIO"]),

    })).optional()
 })