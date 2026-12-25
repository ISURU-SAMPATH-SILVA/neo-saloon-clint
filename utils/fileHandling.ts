import "server-only";
import { MediaType } from "@/app/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const MAX_IMAGE_OR_PDF_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export function isValidFile(file: FormDataEntryValue | null): file is File {
  if (!file || !(file instanceof File)) {
    return false;
  }

  if (!ALLOWED_TYPES.includes(file.type as (typeof ALLOWED_TYPES)[number])) {
    return false;
  }

  const maxSize = file.type.startsWith("video/")
    ? MAX_VIDEO_SIZE
    : MAX_IMAGE_OR_PDF_SIZE;

  return file.size > 0 && file.size <= maxSize;
}

export async function hasValidSignature(file: File): Promise<boolean> {
  const buffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // JPEG: FF D8 FF
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

  // PNG: 89 50 4E 47
  const isPng =
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;

  // WEBP: RIFF....WEBP
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  // PDF: %PDF
  const isPdf =
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46;
	const isMp4OrMov =
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70;

  const isWebm =
    bytes[0] === 0x1a &&
    bytes[1] === 0x45 &&
    bytes[2] === 0xdf &&
    bytes[3] === 0xa3;

  return isJpeg || isPng || isWebp || isPdf || isMp4OrMov || isWebm;

 
}

export function getMediaType(file: File): MediaType {
  if (file.type.startsWith("image/")) {
    return MediaType.IMAGE;
  } else if (file.type === "application/pdf") {
    return MediaType.PDF;
  } else if (file.type.startsWith("video/")) {
    return MediaType.VIDEO;
  } else {
    throw new InvalidFileError("Unknown media type");
  }
}
export async function uploadFileToSupabase(file: File, userId: string) {
  if (!isValidFile(file)) {
    throw new InvalidFileError(
      "Invalid file type or size. Only JPEG, PNG, WebP, and PDF under 10MB are allowed.",
    );
  }

  const validSignature = await hasValidSignature(file);
  if (!validSignature) {
    throw new InvalidFileError("File content does not match an allowed type.");
  }

  const ext = MIME_TO_EXTENSION[file.type] ?? "bin";
  const uniqueFileName = `${randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("media")
    .upload(uniqueFileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new FileUploadError(
      "Error uploading file to Supabase: " + uploadError.message,
    );
  }

  try {
    const media = await prisma.media.create({
      data: {
        url: uniqueFileName,
        type: getMediaType(file),
        uploadedById: userId,
      },
    });
    return media;
  } catch (error) {
    await supabase.storage.from("media").remove([uniqueFileName]);

    if (error instanceof Error) {
      throw new FileUploadError(
        "Error creating media record in database: " + error.message,
      );
    }
    throw new FileUploadError("Error creating media record in database");
  }
}

export class FileUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileUploadError";
  }
}

export class InvalidFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidFileError";
  }
}
