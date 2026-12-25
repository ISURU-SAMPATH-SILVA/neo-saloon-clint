import { MediaLocation } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import catchError from "@/types/errorHdaling/catch";
import { getUser, isPrivileges } from "@/utils/authorization";
import {
  FileUploadError,
  InvalidFileError,
  isValidFile,
  supabase,
  uploadFileToSupabase,
} from "@/utils/fileHandling";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!(await isPrivileges(request, "media : create"))) {
      return NextResponse.json(
        {
          message: "Forbidden",
        },
        {
          status: 403,
        },
      );
    }

    const formData = await request.formData();
    const files = formData.getAll("file");

    if (files.length === 0) {
      return NextResponse.json(
        { message: "No files uploaded" },
        { status: 400 },
      );
    }
    if (files.length > 10) {
      return NextResponse.json(
        { message: "You can upload a maximum of 10 files at a time" },
        { status: 400 },
      );
    }
    const preferredStorageProvider =
      process.env.PREFERD_STORAGE_PROVIDER || "SUPABASE";

    if (preferredStorageProvider === "SUPABASE") {
      for (const file of files) {
        if (!isValidFile(file)) {
          throw new InvalidFileError(
            "Invalid file type or size. Images/PDFs must be under 10MB and videos (MP4, WebM, MOV) under 50MB.",
          );
        }
      }

      const uploadedMedia = [];
      for (const file of files) {
        const media = await uploadFileToSupabase(file as File, user.id);
        uploadedMedia.push(media);
      }

      return NextResponse.json({
        message: "Files uploaded successfully",
        media: uploadedMedia,
      });
    } else {
      return NextResponse.json(
        { message: "Storage provider not implemented" },
        { status: 500 },
      );
    }
  } catch (erry) {
    if (erry instanceof InvalidFileError) {
      return NextResponse.json({ message: erry.message }, { status: 400 });
    }
    if (erry instanceof FileUploadError) {
      return NextResponse.json({ message: erry.message }, { status: 500 });
    }
    return catchError(erry);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUser(request);
    if (!user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }
    if (!(await isPrivileges(request, "media : read"))) {
      return NextResponse.json(
        {
          message: "Forbidden",
        },
        {
          status: 403,
        },
      );
    }

    const mediaId = request.nextUrl.searchParams.get("id");
    if (!mediaId) {
      return NextResponse.json(
        { message: "Media ID is required" },
        { status: 400 },
      );
    }

    const media = await prisma.media.findUnique({
      where: {
        id: mediaId,
      },
    });

    if (!media) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }

    if (media?.location === MediaLocation.SUPABASE) {
      const { data, error } = await supabase.storage
        .from("media")
        .createSignedUrl(media.url, 3600);

      if (error || !data) {
        return NextResponse.json(
          { message: "Error generating signed URL" },
          { status: 500 },
        );
      }

      return NextResponse.redirect(data.signedUrl);
    } else {
      return NextResponse.json(
        { message: "Storage provider not implemented" },
        { status: 501 },
      );
    }
  } catch (error) {
    return catchError(error);
  }
}
