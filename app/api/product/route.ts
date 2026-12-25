import { ProductStatus } from "@/app/generated/prisma/browser";
import prisma from "@/lib/prisma";
import ProductCreationRequestSchema from "@/types/dto/ProductCreationRequesr";
import ProductUpadateRequestSchema, {
  MediaArrySchema,
} from "@/types/dto/ProductUpdateRequest";
import catchError from "@/types/errorHdaling/catch";
import { isPrivileges } from "@/utils/authorization";
import getPageInfo from "@/utils/pagelnfoRetrieval";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const params = getPageInfo(request);
  if (params.pageSize > 50) {
    return NextResponse.json(
      { message: "page size cannot be greater than 50" },
      { status: 400 },
    );
  }

  const hasPrivalege = await isPrivileges(request, "Product : read");
  if (hasPrivalege) {
    const totalProduct = await prisma.product.count({
      where: {
        NOT: {
          status: ProductStatus.DISCONTINUED,
        },
      },
    });

    const toatalPages = Math.ceil(totalProduct / params.pageSize);
    const products = await prisma.product.findMany({
      skip: (params.pageNumber - 1) * params.pageSize,
      take: params.pageSize,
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
      where: {
        NOT: {
          status: ProductStatus.DISCONTINUED,
        },
      },
    });
    return NextResponse.json({
      message: "Products retrieved successfully",
      products: products,
      pagination: {
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        totalPages: toatalPages,
        totalProducts: totalProduct,
      },
    });
  } else {
    const totalaProduct = await prisma.product.count({
      where: {
        status: ProductStatus.ACTIVE,
      },
    });
    const totalPages = Math.ceil(totalaProduct / params.pageSize);
    const products = await prisma.product.findMany({
      skip: (params.pageNumber - 1) * params.pageSize,
      take: params.pageSize,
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
      where: {
        status: ProductStatus.ACTIVE,
      },
    });
    return NextResponse.json({
      message: "products retrieved successfully",
      products: products,
      pagination: {
        pageNumber: params.pageNumber,
        pageSize: params.pageSize,
        totalPages: totalPages,
        totalProducts: totalaProduct,
      },
    });
  }
}

export async function POST(request: NextRequest) {
  //product add karanna
  try {
    const hasPrivalege = await isPrivileges(request, "Product : add");
    if (hasPrivalege) {
      const body = await request.json();
      const parsedBody = ProductCreationRequestSchema.parse(body); //upload Schema
      const existingProduct = await prisma.product.findUnique({
        where: { sku: parsedBody.sku },
      });

      if (existingProduct) {
        return NextResponse.json(
          { message: "Product with this SKU already exists" },
          { status: 409 },
        );
      }

      const product = await prisma.product.create({
        data: {
          sku: parsedBody.sku,
          name: parsedBody.name,
          altName: parsedBody.altName,
          description: parsedBody.description,
          stock: parsedBody.stock,
          status: parsedBody.status,
          price: parsedBody.price,
          compareAtPrice: parsedBody.compareAtPrice,
          brand: parsedBody.brand,
          model: parsedBody.model,
        },
      });

      const mediaIds: string[] = body.mediaIds;

      if (mediaIds != null && mediaIds.length > 0) {
        for (let i = 0; i < mediaIds.length; i++) {
          const mediaId = mediaIds[i];

          const ifExists = await prisma.media.findUnique({
            where: {
              id: mediaIds[i],
            },
          });

          if (ifExists == null) {
            continue;
          }

          if (i === 0 && ifExists.type !== "IMAGE") {
            return NextResponse.json(
              { message: "First media item must be an image." },
              { status: 400 },
            );
          }
          await prisma.productMediaRecode.create({
            data: {
              productId: product.id,
              mediaId: mediaId,
              index: i,
            },
          });
        }
      }

      return NextResponse.json({
        message: "Product created successfully",
      });
    } else {
      return NextResponse.json(
        {
          message: "You do not have the required privilege to add a product",
        },
        {
          status: 403,
        },
      );
    }
  } catch (error) {
    return catchError(error);
  }
}
export async function DELETE(request: NextRequest) {
  //product delete karanna
  const hasprivalege = await isPrivileges(request, "Product : delete");
  if (!hasprivalege) {
    return NextResponse.json(
      {
        message: "You do not have the required privilege to delete a product",
      },
      {
        status: 403,
      },
    );
  }
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (id === null) {
      return NextResponse.json(
        {
          message: "Product id is required for deletion",
        },
        {
          status: 400,
        },
      );
    }
    const existingProduct = await prisma.product.findUnique({
      //id ekenproduct ekakak thiyanawa balima
      where: { id: id },
    });
    if (existingProduct === null) {
      return NextResponse.json(
        {
          message: "Product with this id does not exist",
        },
        {
          status: 404,
        },
      );
    }
    await prisma.product.update({
      where: { id: id },
      data: { status: ProductStatus.DISCONTINUED },
    });
    return NextResponse.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    return catchError(error);
  }
}

export async function PUT(request: NextRequest) {
  const hasPrivilege = await isPrivileges(request, "Product : update");
  if (!hasPrivilege) {
    return NextResponse.json(
      {
        message: "You do not have the required privilege to update a product",
      },
      { status: 403 },
    );
  }

  const id = request.nextUrl.searchParams.get("id");
  if (id === null) {
    return NextResponse.json(
      { message: "Product id is required for update" },
      { status: 400 },
    );
  }

  try {
    const body = await request.json();
    const parsedBody = ProductUpadateRequestSchema.parse(body);

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (existingProduct === null) {
      return NextResponse.json(
        { message: "Product with this id does not exist" },
        { status: 404 },
      );
    }

    if (existingProduct.status === ProductStatus.DISCONTINUED) {
      return NextResponse.json(
        { message: "Cannot update product Not Found" },
        { status: 400 },
      );
    }

    if (parsedBody.sku && parsedBody.sku !== existingProduct.sku) {
      const skuExists = await prisma.product.findUnique({
        where: { sku: parsedBody.sku },
      });
      if (skuExists) {
        return NextResponse.json(
          { message: "Another product with this SKU already exists" },
          { status: 409 },
        );
      }
    }

    let orderedValidMediaIds: string[] | undefined;

    if (parsedBody.mediaIds !== undefined) {
      if (parsedBody.mediaIds.length > 0) {
        const foundMedia = await prisma.media.findMany({
          where: { id: { in: parsedBody.mediaIds } },
          select: { id: true, type: true },
        });
        const mediaMap = new Map(foundMedia.map((m) => [m.id, m]));

        orderedValidMediaIds = parsedBody.mediaIds.filter((mediaId) =>
          mediaMap.has(mediaId),
        );

        if (orderedValidMediaIds.length > 0) {
          const firstMedia = mediaMap.get(orderedValidMediaIds[0]);
          if (firstMedia && firstMedia.type !== "IMAGE") {
            return NextResponse.json(
              { message: "First media item must be an image." },
              { status: 400 },
            );
          }
        }
      } else {
        orderedValidMediaIds = [];
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          sku: parsedBody.sku ?? existingProduct.sku,
          name: parsedBody.name ?? existingProduct.name,
          altName: parsedBody.altName ?? existingProduct.altName,
          stock: parsedBody.stock ?? existingProduct.stock,
          status: parsedBody.status ?? existingProduct.status,
          price: parsedBody.price ?? existingProduct.price,
          description: parsedBody.description ?? existingProduct.description,
          brand: parsedBody.brand ?? existingProduct.brand,
          model: parsedBody.model ?? existingProduct.model,
          compareAtPrice:
            parsedBody.compareAtPrice ?? existingProduct.compareAtPrice,
        },
      });

      if (orderedValidMediaIds !== undefined) {
        await tx.productMediaRecode.deleteMany({
          where: { productId: id },
        });

        if (orderedValidMediaIds.length > 0) {
          await tx.productMediaRecode.createMany({
            data: orderedValidMediaIds.map((mediaId, index) => ({
              productId: id,
              mediaId,
              index,
            })),
          });
        }
      }
    });

    return NextResponse.json(
      { message: "Product updated successfully" },
      { status: 200 },
    );
  } catch (error) {
    return catchError(error);
  }
}