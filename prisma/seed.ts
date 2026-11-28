import { PrismaClient, Prisma } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const userData: Prisma.UserCreateInput[] = [
  {
 email:"admin@gmail.com",
  firstName:"admin",   
  lastName:"admin",     
  password:"$2a$12$oTEQBs5IhZruxUwVGNzbvOwB4IE8uTPKRGws38JSivIum3d8SOTMm",//123  
  role:"ADMIN",      
 privileges:[]  
  },
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();