import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const BUCKET_NAME = "workout-photos";

export interface CompressedPhoto {
  blob: Blob;
  previewDataUrl: string;
  sizeKb: number;
}

/**
 * Compresses an uploaded photo in the browser to max 1080px on the longest edge
 * as JPEG (~120–180 KB) so Supabase Storage (1 GB free tier) holds ~6,500+ photos.
 */
export async function compressWorkoutPhoto(
  file: File,
  maxDimension = 1080,
  quality = 0.8
): Promise<CompressedPhoto> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Bitte wähle eine gültige Bilddatei (JPG, PNG oder WebP).");
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Bild konnte nicht gelesen werden."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Bild konnte nicht verarbeitet werden."));
    image.src = dataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas nicht verfügbar.");
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error("Kompression fehlgeschlagen."));
      },
      "image/jpeg",
      quality
    );
  });

  const previewDataUrl = canvas.toDataURL("image/jpeg", 0.72);
  return {
    blob,
    previewDataUrl,
    sizeKb: Math.max(1, Math.round(blob.size / 1024)),
  };
}

/**
 * Uploads a compressed workout photo to Supabase Storage (`workout-photos/<userId>/...`).
 * Falls back to the compressed preview dataUrl if running in local-only mode.
 */
export async function uploadWorkoutPhoto(
  userId: string,
  compressed: CompressedPhoto
): Promise<string> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase || userId.startsWith("local-")) {
    return compressed.previewDataUrl;
  }

  const rand = Math.random().toString(36).slice(2, 9);
  const path = `${userId}/${Date.now()}-${rand}.jpg`;

  const { error } = await supabase.storage.from(BUCKET_NAME).upload(path, compressed.blob, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`Foto-Upload fehlgeschlagen: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Deletes a workout photo from Supabase Storage when its feed post is deleted.
 */
export async function deleteWorkoutPhotoByUrl(photoUrl?: string | null): Promise<void> {
  if (!photoUrl || !photoUrl.includes(`/${BUCKET_NAME}/`)) return;
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  const marker = `/object/public/${BUCKET_NAME}/`;
  const idx = photoUrl.indexOf(marker);
  if (idx === -1) return;

  const objectPath = decodeURIComponent(photoUrl.slice(idx + marker.length).split("?")[0]);
  if (!objectPath) return;

  await supabase.storage.from(BUCKET_NAME).remove([objectPath]);
}
