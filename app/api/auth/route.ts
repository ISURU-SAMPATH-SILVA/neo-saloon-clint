import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";

export async function POST(requst: NextRequest) {
  const body = await requst.json();
  if (body.email == null) {
    return NextResponse.json({
      message: "email is required",
    });
  }
  const user = await prisma.user.findFirst({
    where: {
      email: body.email, //hoyana felld eka
    },
  });
  if (user == null) {
    return NextResponse.json({
      message: "user not found",
    });
  }

  const isPasswordValid = await bcrypt.compare(body.password, user.password);//pw hashing
  if (isPasswordValid) {//jwt token generation
    const secretText = process.env.jose_secret as string;
    const secrer = new TextEncoder().encode(secretText);
    const token = await new jose.SignJWT({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      privileges: user.privileges,
    }).setProtectedHeader({ alg: "HS256" }).sign(secrer)
   
const response = NextResponse.json({
   message:"Login successful",
   role:user.role,
  })

  response.cookies.set({
    name:"UserLoging",//UserLoging web token eka cookie ekakata set karanawa
    value:token,
    httpOnly:true,
    secure:false,
  sameSite:"lax",
  maxAge:60*60*24*7,//7 days
  })
  return response
  } 
  
  else {
    return NextResponse.json({
      message: "password is incorrect",
    });
  }
}
