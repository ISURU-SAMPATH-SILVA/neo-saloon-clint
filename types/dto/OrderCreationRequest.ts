import { z } from "zod";

const OrderItemRequestSchema = z.object({
  id: z
    .string({ message: "Product ID must be a string" })
    .min(1, "Product ID is required")
    .uuid("Invalid product ID format"),
  quantity: z
    .number({ message: "Quantity must be a number" })
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(1000, "Quantity must be less than 1,000")
    .default(1),
});

const OrderCreationRequestSchema = z.object({
  name: z
    .string({ message: "Customer name must be a string" })
    .min(1, "Customer name is required")
    .max(100, "Customer name must be less than 100 characters"),
  email: z
    .string()
    .email("Invalid email address")
    .max(150, "Email must be less than 150 characters")
    .optional()
    .or(z.literal("")),
  phoneNumber: z
    .string({ message: "Phone number must be a string" })
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must be at most 15 characters")
    .regex(/^\+?[0-9\s-]+$/, "Invalid phone number format"),
  addressLine1: z
    .string({ message: "Address line 1 must be a string" })
    .min(1, "Address line 1 is required")
    .max(200, "Address line 1 must be less than 200 characters"),
  addressLine2: z
    .string()
    .max(200, "Address line 2 must be less than 200 characters")
    .optional()
    .default(""),
  city: z
    .string({ message: "City must be a string" })
    .min(1, "City is required")
    .max(100, "City must be less than 100 characters"),
  postalCode: z.coerce
    .string({ message: "Postal code is required" })
    .min(1, "Postal code is required")
    .max(20, "Postal code must be less than 20 characters")
    .regex(/^[A-Za-z0-9\s-]+$/, "Invalid postal code format"),
  country: z
    .string()
    .max(20, "Country must be less than 200 characters")
    .optional()
    .default("Sri Lanka"),
  notes: z
    .string()
    .max(500, "Notes must be less than 500 characters")
    .optional()
    .default(""),
  paymentMethod: z
    .enum(["CARD", "BANK_TRANSFER", "CASH_ON_DELIVERY", "CASH"], {
      message:
        "Payment method must be one of CARD, BANK_TRANSFER, CASH_ON_DELIVERY, CASH",
    })
    .default("CARD"),
  orderItems: z
    .array(OrderItemRequestSchema, {
      message: "Order items must be an array",
    })
    .min(1, "Order must contain at least one item")
    .max(100, "Order cannot exceed 100 items"),
});

export type OrderItemRequest = z.infer<typeof OrderItemRequestSchema>;
export type OrderCreationRequest = z.infer<typeof OrderCreationRequestSchema>;
export default OrderCreationRequestSchema;