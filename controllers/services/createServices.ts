import prisma from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";
import { ServiceCreationRequest } from "@/types/dto/ServicesCreationRequest";

export class ServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

export async function createService(body: ServiceCreationRequest) {
  // Check if a service with the same name already exists
  const existingService = await prisma.service.findFirst({
    where: {
      name: {
        equals: body.name,
        mode: "insensitive",
      },
    },
    select: { id: true },
  });

  if (existingService) {
    throw new ServiceError(
      `A service named "${body.name}" already exists`,
      409
    );
  }

  const service = await prisma.service.create({
    data: {
      name: body.name,
      description: body.description,
      price: new Prisma.Decimal(body.price),
      estimatedTimeInMinute: body.estimatedTimeInMinutes, // schema.prisma එකේ තියෙන්නේ singular නම
      categories: body.categories,
      status: body.status,
      priorConsultationRequired: body.priorConsultationRequired,

      // Service media
      media: {
        create: body.media.map((media) => ({
          url: media.url,
          type: media.type,
        })),
      },

      // Service variants
      variants: {
        create: body.variants.map((variant) => ({
          name: variant.name,
          description: variant.description, // schema.prisma එකට අනුව required
          price: new Prisma.Decimal(variant.price),
          priorConsultationRequired: variant.priorConsultationRequired,

          // Variant media
          media: {
            create: variant.media.map((media) => ({
              url: media.url,
              type: media.type,
            })),
          },
        })),
      },
    },

    // Return created service with relationships
    include: {
      media: true,
      variants: {
        include: {
          media: true,
        },
      },
    },
  });

  return service;
}