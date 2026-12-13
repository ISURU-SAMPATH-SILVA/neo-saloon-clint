import { z } from "zod";
import {
  ServiceCategory,
  ServiceStatus,
  MediaType,
} from "@/app/generated/prisma/enums";

const ServiceCategoryEnum = z.nativeEnum(ServiceCategory);
const ServiceStatusEnum = z.nativeEnum(ServiceStatus);
const MediaTypeEnum = z.nativeEnum(MediaType);

const isValidMediaUrlOrPath = (value: string) => {
  if (value.startsWith("/")) {
    return value.length > 1 && !value.includes("..");
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

// Media Schema
export const ServiceMediaSchema = z.object({
  url: z
    .string({ message: "Media URL is required" })
    .trim()
    .min(1, "Media URL is required")
    .refine(isValidMediaUrlOrPath, {
      message: "Please provide a valid HTTP(S) URL or relative path",
    }),
  type: MediaTypeEnum,
});

// Variant Schema
export const ServiceVariantSchema = z.object({
  name: z
    .string({ message: "Variant name is required" })
    .trim()
    .min(1, "Variant name is required")
    .max(100, "Variant name cannot exceed 100 characters"),
    description: z
    .string({ message: "Variant description is required" })
    .trim()
    .min(1, "Variant description is required")
    .max(1000, "Variant description cannot exceed 1000 characters"),
  price: z
    .number({ message: "Variant price must be a number" })
    .positive("Variant price must be greater than 0"),
  priorConsultationRequired: z.boolean().default(false),
  media: z
    .array(ServiceMediaSchema)
    .max(20, "A variant cannot have more than 20 media items")
    .default([]),
});

// Main Service Creation Schema
const ServiceCreationRequestSchema = z.object({
  name: z
    .string({ message: "Service name is required" })
    .trim()
    .min(1, "Service name is required")
    .max(150, "Service name cannot exceed 150 characters"),
  description: z
    .string({ message: "Service description is required" })
    .trim()
    .min(1, "Service description is required")
    .max(2000, "Service description cannot exceed 2000 characters"),
  price: z
    .number({ message: "Service price must be a number" })
    .positive("Service price must be greater than 0"),
  estimatedTimeInMinutes: z
    .number({ message: "Estimated time must be a number" })
    .int("Estimated time must be a whole number")
    .min(1, "Estimated time must be at least 1 minute")
    .max(10080, "Estimated time cannot exceed 7 days (10,080 minutes)"),
  categories: z
    .array(ServiceCategoryEnum)
    .min(1, "At least one service category is required")
    .refine(
      (categories) => new Set(categories).size === categories.length,
      {
        message: "Duplicate service categories are not allowed",
      }
    ),
  status: ServiceStatusEnum.default(ServiceStatus.ACTIVE),
  priorConsultationRequired: z.boolean().default(false),
  variants: z
    .array(ServiceVariantSchema)
    .max(50, "A service cannot have more than 50 variants")
    .refine(
      (variants) => {
        const normalizedNames = variants.map((v) => v.name.toLowerCase());
        return new Set(normalizedNames).size === normalizedNames.length;
      },
      {
        message: "Duplicate variant names are not allowed",
      }
    )
    .default([]),
  media: z
    .array(ServiceMediaSchema)
    .max(20, "A service cannot have more than 20 media items")
    .default([]),
});

export default ServiceCreationRequestSchema;

export type ServiceCreationRequest = z.infer<
  typeof ServiceCreationRequestSchema
>;
export type ServiceVariantRequest = z.infer<typeof ServiceVariantSchema>;
export type ServiceMediaRequest = z.infer<typeof ServiceMediaSchema>;