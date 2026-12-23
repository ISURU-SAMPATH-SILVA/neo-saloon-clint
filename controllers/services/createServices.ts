import prisma from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";
import { ServiceCreationRequest } from "@/types/dto/ServicesCreationRequest";

export class ServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400,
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
      409,
    );
  }

  const service = await prisma.service.create({
    data: {
      name: body.name,
      description: body.description,
      price: new Prisma.Decimal(body.price),
      estimatedTimeInMinute: body.estimatedTimeInMinutes,
      categories: body.categories,
      status: body.status,
      priorConsultationRequired: body.priorConsultationRequired,
    },
  });

  // Service media
  if (body.mediaids && body.mediaids.length > 0) {
    for (let i = 0; i < body.mediaids.length; i++) {
      const mediaId = body.mediaids[i];

      const ifExists = await prisma.media.findUnique({
        where: { id: mediaId },
      });

      if (!ifExists) {
        continue;
      }

      await prisma.serviceMediaRecode.create({
        data: {
          serviceId: service.id,
          mediaId: mediaId,
          index: i,
        },
      });
    }
  }

  // Service variants & variant media
  if (body.variants && body.variants.length > 0) {
    for (const variant of body.variants) {
      const createdVariant = await prisma.variant.create({
        data: {
          name: variant.name,
          description: variant.description,
          price: new Prisma.Decimal(variant.price),
          serviceId: service.id,
          priorConsultationRequired: variant.priorConsultationRequired,
        },
      });

      if (variant.mediaids && variant.mediaids.length > 0) {
        for (let i = 0; i < variant.mediaids.length; i++) {
          const mediaId = variant.mediaids[i];

          const ifExists = await prisma.media.findUnique({
            where: { id: mediaId },
          });

          if (!ifExists) {
            continue;
          }

          await prisma.variantMediaRecode.create({
            data: {
              variantId: createdVariant.id,
              mediaId: mediaId,
              index: i,
            },
          });
        }
      }
    }
  }

  const createdService = await prisma.service.findUnique({
    where: {
      id: service.id,
    },
    include: {
      variants: {
        include: {
          media: {
            orderBy: {
              index: "asc",
            },
            include: {
              media: true,
            },
          },
        },
      },
      media: {
        orderBy: {
          index: "asc",
        },
        include: {
          media: true,
        },
      },
    },
  });

  return createdService;
}