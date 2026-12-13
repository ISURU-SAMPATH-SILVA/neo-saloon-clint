import { createOrder, OrderError } from "@/controllers/orders/createOrder";
import OrderCreationRequestSchema from "@/types/dto/OrderCreationRequest";
import { getUser } from "@/utils/authorization";
import { getFirstError } from "@/utils/getFristZodeError";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getUser(request);
   

    const body = await request.json();

    const validationResult = OrderCreationRequestSchema.safeParse(body);

    if (!validationResult.success) {
      const message = getFirstError(validationResult.error);

      return NextResponse.json(
        {
          message: message,
        },
        {
          status: 400,
        },
      );
    }

    const response = await createOrder(validationResult.data, user?.id);

    return NextResponse.json(
      {
        message: "order create succesfully",
        order: response,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return NextResponse.json(
        { message: error.message },
        { status: error.statusCode },
      );
    }

    console.error("Create order error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
