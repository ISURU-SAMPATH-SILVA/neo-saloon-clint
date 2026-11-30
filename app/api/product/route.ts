import { isPrivileges } from "@/utils/authorization";
import { NextRequest, NextResponse } from "next/server";


export async function GET(request: NextRequest ) {


}


export async function POST(request: NextRequest )

{
try{

      const hasPrivalege = await isPrivileges(request,"Product : add")
  if(hasPrivalege){
    const body = await request.json();
    

  }else{
    return  NextResponse.json({
        message:"You do not have the required privilege to add a product"
    },{
        status:401
    })
  }

}catch{

}

}

