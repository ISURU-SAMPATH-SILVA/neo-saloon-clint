import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";

export async function POST(requst: NextRequest) {
  const body = await requst.json();
  //
  if (body.email == null) {
    return NextResponse.json({
      message: "email is required",
    },{
      status:422
    }
  );
  }
  if (body.password == null) {
    return NextResponse.json({
      message: "password is required",
    },{
      status:422
    }
  );
  }
  const user = await prisma.user.findFirst({
    where: {
      email: body.email, //hoyana felld eka
    },
  });
  if (user == null) {
    return NextResponse.json({
   message: "Invalid email or password",
      
    },{

      status:401
    });
  }

  if(user.status !="ACTIVE"){
    if(user.status === "BANNED"){
        return NextResponse.json({
      message:"Your Account is BANNED. Please contact the administrator"
    },{
      status:403
    })

    }else if(user.status === "SUSPENDED"){
      return NextResponse.json({
        message:"Your Account is SUSPENDED. Please contact the administrator"
      },
    {
      status:403
    })
    }

    else{
      return NextResponse.json({
        message:"Your Account is INACTIVE. Please contact the administrator"
      },
    {
      status:403
    })
    }
  
  }

  const isPasswordValid = await bcrypt.compare(body.password, user.password);//pw hashing
  if (isPasswordValid) {   
    await prisma.user.update({
      where:{
        id:user.id
      },
      data:{
        lastLogin:new Date()
      }
    })
    //jwt token generation
    const secretText = process.env.jose_secret as string;
    const secrer = new TextEncoder().encode(secretText);
    const token = await new jose.SignJWT({
      id:user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      privileges: user.privileges,
    }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secrer)
   
const response = NextResponse.json({
   message:"Login successful",
   role:user.role,
  })

  response.cookies.set({
    name:"UserLoging",//UserLoging web token eka cookie ekakata set karanawa
    value:token,
    httpOnly:true,
   secure: process.env.NODE_ENV === "production",
  sameSite:"lax",
  maxAge:60*60*24*7,//7 days
  })
  return response
  } 
  
  else {
    return NextResponse.json({
      message: "Invalid email or password"
    },{
      status:401
    });
  }
}
export async function DELETE() {
  const response = NextResponse.json({ message: "Logout successful" });
  response.cookies.set({
    name: "UserLoging",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
  return response;
}