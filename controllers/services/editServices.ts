import prisma from "@/lib/prisma";
import { ServiceCreationRequest } from "@/types/dto/ServicesCreationRequest";

export async function editService(
  body: ServiceCreationRequest,
  serviceId: string,
) {
  return await prisma.$transaction(async (tx) => {
    // Check whether service exists
    const existingService = await tx.service.findUnique({
      where: {
        id: serviceId,
      },
    });

    if (!existingService) {
      throw new Error("Service not found");
    }

    // Prepare update data
    const updateData: any = {};

    if (body.name !== undefined) updateData.name = body.name;

    if (body.description !== undefined)
      updateData.description = body.description;

    if (body.price !== undefined) updateData.price = body.price;

    if (body.estimatedTimeInMinutes !== undefined)
      updateData.estimatedTimeInMinute = body.estimatedTimeInMinutes;

    if (body.categories !== undefined) updateData.categories = body.categories;

    if (body.status !== undefined) updateData.status = body.status;

    if (body.priorConsultationRequired !== undefined)
      updateData.priorConsultationRequired = body.priorConsultationRequired;

    // Replace service media only when provided
if (body.media !== undefined) {
  updateData.media = {
    deleteMany: {},
    create: body.media.map((media) => ({
      url: media.url,
      type: media.type,
    })),
  };
}

    // Replace variants only when provided
   if (body.variants !== undefined) {
  updateData.variants = {
    deleteMany: {},
    create: body.variants.map((variant) => ({
      name: variant.name,
      description: variant.description,
      price: variant.price,
      priorConsultationRequired: variant.priorConsultationRequired,
      media: {
        create: (variant.media ?? []).map((media) => ({
          url: media.url,
          type: media.type,
        })),
      },
    })),
  };
}

    // Update service
    const updatedService = await tx.service.update({
      where: {
        id: serviceId,
      },

      data: updateData,

      include: {
        media: true,
        variants: {
          include: {
            media: true,
          },
        },
      },
    });

    return updatedService;
  });
}
