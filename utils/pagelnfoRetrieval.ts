import { NextRequest } from "next/server";

export default function getPageInfo(request: NextRequest) {
  const pageRaw = Number.parseInt(
    request.nextUrl.searchParams.get("page") ?? "1",
    10,
  );
  const sizeRaw = Number.parseInt(
    request.nextUrl.searchParams.get("size") ?? "10",
    10,
  );

  const pageNumber = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const pageSize =
    Number.isFinite(sizeRaw) && sizeRaw > 0 ? Math.min(sizeRaw, 50) : 10;

  return {
    pageNumber,
    pageSize,
  };
}