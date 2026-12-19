import { ProductStatus } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import catchError from "@/types/errorHdaling/catch";
import { isPrivileges } from "@/utils/authorization";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (id == null) {
    return NextResponse.json(
      { message: "Product ID is required" },
      { status: 400 },
    );
  }
  try {
   const product = await prisma.product.findUnique({
  where: { id },
  select: {
    id: true,
    sku: true,
    name: true,
    altName: true,
    description: true,
    stock: true,
    status: true,
    price: true,
    compareAtPrice: true,
    brand: true,
    model: true,
    media: {
      select: {
        id: true,
        url: true,
        type: true,
      },
    },
  },
});

    if (product == null) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }
    if (product.status === ProductStatus.DISCONTINUED) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 403 },
      );
    }
    if (product.status === ProductStatus.INACTIVE) {
      const hasPrivalge = await isPrivileges(request, "Product : read");
      if (!hasPrivalge)
        return NextResponse.json(
          { message: "your not have required privileges to view this product" },
          {
            status: 403,
          },
        );
    }
    return NextResponse.json(
      {
        message: "Product retrieved successfully",
        product: product,
      },
      { status: 200 }
    );
  } catch (error) {
    return catchError(error);
  }
}
