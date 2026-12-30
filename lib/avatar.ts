import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";
import { currentUser } from "@/lib/supabase/current-user";

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

async function myPhotos() {
  const supabase = createClient();
  const user = await currentUser(supabase);
  if (!user) throw new Error("You must be logged in to change your photo.");

  const folder = supabase.storage.from("avatars");

  return {
    supabase,
    folder,
    userId: user.id,
    /** Removes every photo of this person but one. */
    async clear(keep?: string) {
      const { data, error } = await folder.list(user.id);
      if (error) throw error;

      const old = data.filter((file) => file.name !== keep).map((file) => `${user.id}/${file.name}`);
      if (old.length === 0) return;

      const { error: removeError } = await folder.remove(old);
      if (removeError) throw removeError;
    },
  };
}

/** Makes the photo smaller, saves it and returns its address. */
export async function savePhoto(original: File) {
  if (!PHOTO_TYPES.includes(original.type)) throw new Error("Choose a JPG, PNG or WebP image.");
  if (original.size > MAX_PHOTO_SIZE) throw new Error("Choose a photo smaller than 5 MB.");

  const photo = await imageCompression(original, { maxWidthOrHeight: 512, maxSizeMB: 0.3, useWebWorker: true });
  const { supabase, folder, userId, clear } = await myPhotos();
  const name = `avatar-${Date.now()}.${original.type.split("/")[1]}`;

  const { error } = await folder.upload(`${userId}/${name}`, photo, { upsert: true, contentType: photo.type });
  if (error) throw error;

  const url = folder.getPublicUrl(`${userId}/${name}`).data.publicUrl;
  const { error: updateError } = await supabase.auth.updateUser({ data: { avatar_url: url } });
  if (updateError) throw updateError;

  // Last, so a failed upload never costs the photo that was there. An old file left behind does no harm.
  await clear(name).catch(() => {});
  return url;
}

export async function removePhoto() {
  const { supabase, clear } = await myPhotos();

  await clear();
  const { error } = await supabase.auth.updateUser({ data: { avatar_url: "" } });
  if (error) throw error;
}
