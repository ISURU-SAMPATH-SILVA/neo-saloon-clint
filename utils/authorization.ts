import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
import { RequestUserType } from "@/types/requestUser";

//user kenk ganna function eka
export async function getUser(request: NextRequest): Promise<RequestUserType | null> {
  const loginToken = request.cookies.get("UserLoging")?.value;
  if (!loginToken) {
    return null;
  }

  const secretText = process.env.jose_secret;
  if (!secretText) {
    return null;
  }

  const secret = new TextEncoder().encode(secretText);
  try {
    const tokenData = await jose.jwtVerify(loginToken, secret);
    const user = tokenData.payload as unknown as RequestUserType;
    return user;
  } catch {
    return null;
  }
}

export async function isPrivileges(
  request: NextRequest,
  privileges: string,
): Promise<boolean> {
  const user: RequestUserType | null = await getUser(request);
  if (user == null) {
    return false;
  }
  if (user.privileges.includes("*")) {
    return true;
  }
  if (user.privileges.includes(privileges)) {
    return true;
  } else {
    return false;
  }
}