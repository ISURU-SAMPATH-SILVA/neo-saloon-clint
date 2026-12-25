import prisma from "@/lib/prisma";
import { getUser, isPrivileges } from "@/utils/authorization";
import bcrypt from "bcryptjs";
import { userRegistaionRequestSchema } from "@/types/dto/UserRegistrationRequest";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";
import { UserSelfUpdateRequestSchem } from "@/types/dto/UserSelfUpdateRequest";
import { UserUpdateByAdminRequestSchema } from "@/types/dto/UserUpdateByAdminRequest";
import getPaginationInfo from "@/utils/pagelnfoRetrieval";

export async function GET(request: NextRequest) {
  const haveprivileges = await isPrivileges(request, "user : read");
  if (!haveprivileges) {
    return NextResponse.json(
      {
        message:
          "You do not have the required privileges to access this resource.",
      },
      {
        status: 403,
      },
    );
  }
  const params =getPaginationInfo(request)
  const userCount = await prisma.user.count();
  const totalPages = Math.ceil(userCount /params.pageSize); //pages gana
 if (params.pageNumber < 1 || (totalPages > 0 && params.pageNumber > totalPages)) {
    return NextResponse.json(
      {
        message: "Page Numaber Exceed the total pages",
      },
      {
        status: 400,
      },
    );
  }
  const users = await prisma.user.findMany({
    skip: (params.pageNumber - 1) * params.pageSize,
    take: params.pageSize,
    select: {
      id: true,
      email: true,
      phoneNumber: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      createDate: true,
      lastLogin: true,
      privileges: true,
    },
  });

  return NextResponse.json(
    {
      message: "successful user loading..",
      users: users,
      pagination: {
        page: params.pageNumber,
        size: params.pageSize,
        total: userCount,
        totalPages: totalPages,
        totalCount: userCount,
      },
    },
    {
      status: 200,
    },
  );
}

//create User
export async function POST(request: NextRequest) {
  const body = await request.json();
  //validate the body using zod
  try {
    const parseResult = userRegistaionRequestSchema.parse(body);

    const exitingUser = await prisma.user.findUnique({
      where: {
        email: parseResult.email,
      },
    });

    if (exitingUser != null) {
      return NextResponse.json(
        {
          message: "User With This Email Alradyy Exists.",
        },
        {
          status: 409,
        },
      );
    }
 const paswordHash = await bcrypt.hash(parseResult.password, 12);
await prisma.user.create({
  data: {
    email: parseResult.email,
    firstName: parseResult.firstName,
    lastName: parseResult.lastName,
    password: paswordHash,
    phoneNumber: parseResult.phoneNumber,
  },
});
    return NextResponse.json(
      {
        message: "user create sussfully..",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.log(error.issues[0]?.message ?? "Invalid request input");
      return NextResponse.json(
        {
          message: error.issues[0]?.message ?? "Invalid request input",
        },
        {
          status: 400,
        },
      );
    }
    console.log(error);
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
// user upadate kirima
export async function PUT(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  const requestUser = await getUser(request);

  if (id == null) {
    return NextResponse.json(
      {
        message: "id is required",
      },
      {
        status: 422,
      },
    );
  }
  if (requestUser == null) {
    return NextResponse.json(
      {
        message: "You are not Loging",
      },
      {
        status: 401,
      },
    );
  }
  try {
    const parsedBody = await request.json();
    if (requestUser.id == id) {
      //not allo privalage and role
       UserSelfUpdateRequestSchem.parse(parsedBody);
      const user = await prisma.user.findUnique({
        where: {
          id: id,
        },
      });
      if (user == null) {
        return NextResponse.json(
          {
            message: "User not found",
          },
          {
            status: 404,
          },
        );
      }
      await prisma.user.update({
        where: {
          id: id,
        },
        data: {
          email: parsedBody.email || user.email,
          firstName: parsedBody.firstName || user.firstName,
          lastName: parsedBody.lastName || user.lastName,
          phoneNumber: parsedBody.phoneNumber || user.phoneNumber,
          profileImage: parsedBody.profileImage || user.profileImage,
        },
      });
      return NextResponse.json(
        {
          message: "user updated successfully..",
        },
        {
          status: 200,
        },
      );
    } else {
      const haveprivileges = await isPrivileges(request, "user : edit");
      if (!haveprivileges) {
        return NextResponse.json(
          {
            message:
              "You do not have the required privileges to access this resource.",
          },
          {
            status: 403,
          },
        );
      }
      UserUpdateByAdminRequestSchema.parse(parsedBody);
      const user = await prisma.user.findUnique({
        where: {
          id: id || "000000",
        },
      });

      if (user == null) {
        return NextResponse.json(
          {
            message: "user not found",
          },
          {
            status: 404,
          },
        );
      }
      await prisma.user.update({
        where: {
          id: id,
        },
        data: {
          email: parsedBody.email || user.email,
          firstName: parsedBody.firstName || user.firstName,
          lastName: parsedBody.lastName || user.lastName,
          phoneNumber: parsedBody.phoneNumber || user.phoneNumber,
          profileImage: parsedBody.profileImage || user.profileImage,
          role: parsedBody.role || user.role,
          status: parsedBody.status || user.status,
          privileges: parsedBody.privileges || user.privileges,
        },
      });
      return NextResponse.json(
        {
          message: "user updated successfully..",
        },
        {
          status: 200,
        },
      );
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.issues[0]?.message ?? "Invalid request input" },
        { status: 400 },
      );
    }
    console.log(error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
