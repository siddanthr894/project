import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_BYTES } from "@/lib/constants";
import { isSupabaseConfigured, hasSupabaseServiceRole } from "@/lib/supabase/config";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

function detectImageExtension(buffer: Uint8Array): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }

  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }

  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return { ext: "webp", mime: "image/webp" };
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData().catch(() => null);
    const file = formData?.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    if (
      !ALLOWED_IMAGE_MIME_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Only JPG, PNG, and WebP images are permitted." },
        { status: 400 }
      );
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image file size must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const detected = detectImageExtension(bytes);

    if (!detected || detected.mime !== file.type) {
      return NextResponse.json(
        { error: "Uploaded file contents do not match an allowed JPG, PNG, or WebP image." },
        { status: 400 }
      );
    }

    const filename = `product-${Date.now()}-${randomUUID().slice(0, 8)}.${detected.ext}`;

    if (isSupabaseConfigured()) {
      if (!hasSupabaseServiceRole()) {
        return NextResponse.json(
          { error: "SUPABASE_SERVICE_ROLE_KEY is required for server uploads." },
          { status: 500 }
        );
      }

      const supabase = createSupabaseServiceClient();
      const { error } = await supabase.storage
        .from("product-images")
        .upload(filename, bytes, {
          contentType: detected.mime,
          upsert: false,
        });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(filename);

      return NextResponse.json({ url: publicUrl }, { status: 201 });
    }

    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Image upload requires Supabase Storage in production." },
        { status: 503 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("POST /api/upload error:", err);
    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 }
    );
  }
}
