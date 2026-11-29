import prisma from "@/lib/prisma";
import { getUser, isPrivileges } from "@/utils/authorization";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";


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




  const user = await prisma.user.findMany({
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
      users: user,
    },
    {
      status: 200,
    },
  );
}
//create User
export async function POST(request: NextRequest) {
  const body = await request.json();
  if (body.email == null) {
    return NextResponse.json(
      {
        message: "Email is required",
      },
      {
        status: 422,
      },
    );
  }
  if(body.password == null){
    return NextResponse.json(
      {
        message: "Password is required",
      },
      {
        status: 422,
      },
    );
  }
  if(body.firstName == null){
    return NextResponse.json(
      {
        message: "First name is required",
      },
      {
        status: 422,
      },
    );
  }
  if(body.lastName == null){  
    return NextResponse.json(
      {
        message: "Last name is required",
      },
      {
        status: 422,
      },
    );
  }
  const exitingUser = await prisma.user.findUnique(
    {
      where:{
        email:body.email
      }
    }
  )
  if(exitingUser!=null){
    return NextResponse.json({
      message :"User With This Email Alradyy Exists."
    },{
      status:409
    })
  }
  const paswordHash =await bcrypt.hash(body.password,12)//bcrypt walin pasword eka hash kirima
await prisma.user.create({
  data :{
    email : body.email,
    firstName :body.firstName,
    lastName:body.lastName,
    password:paswordHash,
    phoneNumber :body.phoneNumber


  }
})
return NextResponse.json({
  message :"user create sussfully.."
},{
  status:201
}
)

}
// user upadate kirima
export async function PUT(request: NextRequest) {
 const id = request.nextUrl.searchParams.get("id");
 const requestUser= await getUser(request);

 if(id == null){
  return NextResponse.json({
    message:"id is required"
  },{
    status:422
  })
 }
 if(requestUser == null){
  return NextResponse.json({
    message:"You are not Loging"
  },{
    status:401
  })
 }
 if(requestUser.id == id){

 }else{

 }
}