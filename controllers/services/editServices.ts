import prisma from "@/lib/prisma";
import { Prisma } from "@/app/generated/prisma/client";
import { ServiceCreationRequest } from "@/types/dto/ServicesCreationRequest";

export async function editService(
  body: ServiceCreationRequest,
  serviceId: string,
) {
  if (!serviceId) {
    throw new Error("Service ID is required");
  }

  return await prisma.$transaction(async (tx) => {
    const existingService = await tx.service.findUnique({
      where: { id: serviceId },
      include: { variants: { select: { id: true } } },
    });

    if (!existingService) {
      throw new Error("Service not found");
    }

    await tx.service.update({
      where: { id: serviceId },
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

    await tx.serviceMediaRecode.deleteMany({
      where: { serviceId },
    });

    if (body.mediaids.length > 0) {
      const validMedia = await tx.media.findMany({
        where: { id: { in: body.mediaids } },
        select: { id: true },
      });
      const validIds = new Set(validMedia.map((m) => m.id));
      const serviceMediaData = body.mediaids
        .filter((id) => validIds.has(id))
        .map((mediaId, index) => ({
          serviceId,
          mediaId,
          index,
        }));

      if (serviceMediaData.length > 0) {
        await tx.serviceMediaRecode.createMany({
          data: serviceMediaData,
        });
      }
    }

    const oldVariantIds = existingService.variants.map((v) => v.id);
    if (oldVariantIds.length > 0) {
      await tx.variantMediaRecode.deleteMany({
        where: { variantId: { in: oldVariantIds } },
      });
      await tx.variant.deleteMany({
        where: { serviceId },
      });
    }

    for (const variant of body.variants) {
      const createdVariant = await tx.variant.create({
        data: {
          name: variant.name,
          description: variant.description,
          price: new Prisma.Decimal(variant.price),
          serviceId,
          priorConsultationRequired: variant.priorConsultationRequired,
        },
      });

      if (variant.mediaids.length > 0) {
        const validMedia = await tx.media.findMany({
          where: { id: { in: variant.mediaids } },
          select: { id: true },
        });
        const validIds = new Set(validMedia.map((m) => m.id));
        const variantMediaData = variant.mediaids
          .filter((id) => validIds.has(id))
          .map((mediaId, index) => ({
            variantId: createdVariant.id,
            mediaId,
            index,
          }));

        if (variantMediaData.length > 0) {
          await tx.variantMediaRecode.createMany({
            data: variantMediaData,
          });
        }
      }
    }

    return await tx.service.findUnique({
      where: { id: serviceId },
      include: {
        media: {
          orderBy: { index: "asc" },
          include: { media: true },
        },
        variants: {
          include: {
            media: {
              orderBy: { index: "asc" },
              include: { media: true },
            },
          },
        },
      },
    });
  });
}