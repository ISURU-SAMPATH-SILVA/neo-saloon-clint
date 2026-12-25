import { z } from "zod";

export const MediaArrySchema = z.array(
  z.object({
    url: z.string().url(),
    type: z.enum(["IMAGE", "VIDEO"])
  })
);
export const ProductUpdateRequestSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(1, "SKU is required")
    .max(50, "SKU must be 50 characters or less")
    .optional(),
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(50, "Name must be 50 characters or less")
    .optional(),
  altName: z
    .array(z.string().trim())
    .max(10, "Alternative names must be 10 or fewer")
    .optional(),
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(500, "Description must be 500 characters or less")
    .optional(),
  stock: z
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock must be a positive integer")
    .max(1000000, "Stock must be less than 1,000,000")
    .optional(),
  status: z
    .enum(["ACTIVE", "INACTIVE", "DISCONTINUED"], {
      message: "Status must be one of ACTIVE, INACTIVE, DISCONTINUED",
    })
    .optional(),
  price: z.number().min(0, "Price must be 0 or greater").optional(),
compareAtPrice: z.number().min(0, "Compare at price must be 0 or greater").optional(),
  brand: z.string().trim().max(100, "Brand must be 100 characters or less").optional(),
  model: z.string().trim().max(100, "Model must be 100 characters or less").optional(),
mediaIds: z.array(z.string()).optional(),
});


export type ProductUpdateRequest = z.infer<typeof ProductUpdateRequestSchema>;
export default ProductUpdateRequestSchema;
