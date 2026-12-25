import { createService } from "@/controllers/services/createServices";
import deleteService from "@/controllers/services/deleteServices";
import { editService } from "@/controllers/services/editServices";
import { retrieveServices } from "@/controllers/services/retrieveServices";
import ServiceCreationRequestSchema from "@/types/dto/ServicesCreationRequest";
import catchError from "@/types/errorHdaling/catch";
import { getUser, isPrivileges } from "@/utils/authorization";
import { getFirstError } from "@/utils/getFristZodeError";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawPage = Number.parseInt(searchParams.get("pageNumber") ?? "1", 10);
    const rawSize = Number.parseInt(searchParams.get("pageSize") ?? "10", 10);
    const params = {
      pageNumber: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
      pageSize:
        Number.isFinite(rawSize) && rawSize > 0 ? Math.min(rawSize, 50) : 10,
    };

    const hasPrivilege = await isPrivileges(request, "service : read");
    const response = await retrieveServices(params, hasPrivilege);

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    return catchError(error);
  }
}
export async function POST(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json(
        {
          message: "unauthorized",
        },
        {
          status: 401,
        },
      );
    }
    if (!(await isPrivileges(request, "service : create"))) {
      return NextResponse.json(
        {
          message: "unauthorized",
        },
        {
          status: 403,
        },
      );
    }

    const body = await request.json();

    const validationResult = ServiceCreationRequestSchema.safeParse(body);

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

    const respons = await createService(validationResult.data);
    return NextResponse.json(
      {
        message: "Services create Successfully",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message },
         { status: 400 });
    }

    console.error("Create order error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json(
        {
          message: "unauthorized",
        },
        {
          status: 401,
        },
      );
    }
    if (!(await isPrivileges(request, "service : update"))) {
      return NextResponse.json(
        {
          message: "unauthorized",
        },
        {
          status: 403,
        },
      );
    }
    const serviceId = request.nextUrl.searchParams.get("serviceId") || "";
    const body = await request.json();
    const validationResult = ServiceCreationRequestSchema.safeParse(body);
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
    await editService(validationResult.data, serviceId);
    return NextResponse.json({
      message: "Service Update succesfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message },
         { status: 400 });
    }
    return catchError(error);
  }
}
export async function DELETE(request: NextRequest) {
  try {
    if (!(await isPrivileges(request, "service : delete"))) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const serviceId = request.nextUrl.searchParams.get("serviceId") || "";
    await deleteService(serviceId);

    return NextResponse.json(
      { message: "service delete successfully" },
      { status: 200 },
    );
 } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }
    return catchError(error);
  }
}
