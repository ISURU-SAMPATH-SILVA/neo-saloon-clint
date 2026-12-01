import { NextRequest } from "next/server";

export default function getPageInfo(request: NextRequest) {
  const pageNumberInString = request.nextUrl.searchParams.get("page") || "1";
  const pageNumber = parseInt(pageNumberInString as string);
  const pageSizeInString = request.nextUrl.searchParams.get("size") || "10";
  const pageSize = parseInt(pageSizeInString as string);
  return {
    pageNumber: pageNumber,
    pageSize: pageSize,
  };
}
