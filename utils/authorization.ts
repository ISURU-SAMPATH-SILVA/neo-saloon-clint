import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";
 export async function getUser(request: NextRequest) {
  const loginToken = request.cookies.get("UserLoging")?.value;

  const secretText = process.env.jose_secret as string;

  const secret = new TextEncoder().encode(secretText);
  try {
    const user = await jose.jwtVerify(loginToken||"", secret);
    return user.payload;
  } catch (error) {
    return NextResponse.json({
      message: "Invalid token",
    });
  }
}
