import prisma from "@/lib/prisma";
import { Prisma, ProductStatus } from "@/app/generated/prisma/client";
import { OrderCreationRequest } from "@/types/dto/OrderCreationRequest";

// Export custom error class so API routes can return clean HTTP status codes
export class OrderError extends Error {
  constructor(
    message: string,
    public statusCode: number = 400
  ) {
    super(message);
    this.name = "OrderError";
  }
}

export async function createOrder(
  orderInfo: OrderCreationRequest,
  userId?: string
) {
  return await prisma.$transaction(
    async (tx) => {
      // -----------------------------------------
      // 1. VALIDATE USER (IF AUTHENTICATED)
      // -----------------------------------------
      if (userId) {
        const userExists = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true },
        });

        if (!userExists) {
          throw new OrderError("User account not found", 404);
        }
      }

      // -----------------------------------------
      // 2. FETCH PRODUCTS & BUILD LOOKUP MAP
      // -----------------------------------------
      const productIds = orderInfo.orderItems.map((item) => item.id);

      const products = await tx.product.findMany({
        where: {
          id: { in: productIds },
        },
        select: {
          id: true,
          name: true,
          price: true,
          compareAtPrice: true,
          stock: true,
          status: true,
        },
      });

      // Create a Map for O(1) product lookup
      const productMap = new Map(
        products.map((product) => [product.id, product])
      );

      // -----------------------------------------
      // 3. VALIDATE PRODUCTS & CALCULATE TOTAL
      // -----------------------------------------
      const validatedItems = orderInfo.orderItems.map((item) => {
        const product = productMap.get(item.id);

        if (!product) {
          throw new OrderError(`Product with ID ${item.id} not found`, 404);
        }

        if (product.status !== ProductStatus.ACTIVE) {
          throw new OrderError(`${product.name} is currently unavailable`);
        }

        if (product.stock < item.quantity) {
          throw new OrderError(`Insufficient stock for ${product.name}`, 409);
        }

        // Always use the database price rather than client-provided values
        const unitPrice = new Prisma.Decimal(product.price);
        const subtotal = unitPrice.mul(item.quantity);

        return {
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          compareAtPrice: product.compareAtPrice,
          unitPrice,
          subtotal,
        };
      });

      // Calculate total using Decimal to avoid floating-point precision issues
      const total = validatedItems.reduce(
        (sum, item) => sum.plus(item.subtotal),
        new Prisma.Decimal(0)
      );

      // -----------------------------------------
      // 4. DEDUCT PRODUCT STOCK ATOMICALLY
      // -----------------------------------------
      // Conditional atomic updates prevent overselling under concurrent requests
      for (const item of validatedItems) {
        const result = await tx.product.updateMany({
          where: {
            id: item.productId,
            status: ProductStatus.ACTIVE,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (result.count !== 1) {
          throw new OrderError(
            `Stock changed for ${item.productName}. Please try again.`,
            409
          );
        }
      }

      // -----------------------------------------
      // 5. CREATE ORDER, ORDER ITEMS & PAYMENT
      // -----------------------------------------
      const order = await tx.order.create({
        data: {
          customerName: orderInfo.name,
          addressLine1: orderInfo.addressLine1,
          addressLine2: orderInfo.addressLine2,
          city: orderInfo.city,
          customerPhone: orderInfo.phoneNumber,
          postalCode: orderInfo.postalCode,
          note: orderInfo.notes,

          // Attach user relation only when authenticated
          ...(userId && {
            placedByUser: {
              connect: { id: userId },
            },
          }),

          totalAmount: total,

          // Nested creation of order items
          orderItem: {
            create: validatedItems.map((item) => ({
              productId: item.productId,
              name: item.productName,
              quantity: item.quantity,
              price: item.unitPrice,
              compareAt: item.compareAtPrice,
            })),
          },

          // Nested creation of pending payment record
          payment: {
            create: {
              amount: total,
              method: orderInfo.paymentMethod,
              status: "PENDING",
              ...(userId && {
                paidBy: {
                  connect: { id: userId },
                },
              }),
            },
          },
        },
        include: {
          orderItem: true,
          payment: true,
        },
      });

      // -----------------------------------------
      // 6. RETURN CREATED ORDER
      // -----------------------------------------
      return {
        success: true,
        message: "Order created successfully",
        data: order,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      maxWait: 5000,
      timeout: 10000,
    }
  );
}