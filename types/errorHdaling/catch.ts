import { NextResponse } from "next/server";
import { z } from "zod";

export default function catchError(error: unknown) {
  if (error instanceof z.ZodError) {
    return NextResponse.json(
      { message: error.issues[0]?.message ?? "Invalid request input" },
      { status: 400 }
    );
  }

  console.error(error);
  return NextResponse.json(
    { message: "Internal Server Error" },
    { status: 500 }
  );
}
