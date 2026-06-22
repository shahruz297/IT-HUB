import { writeFile, mkdir } from "fs/promises";
import path from "path";

const MAX_SIZE = 5 * 1024 * 1024;

export async function saveClockPhoto(
  file: File,
  type: "in" | "out"
): Promise<string> {
  if (!file || file.size === 0) {
    throw new Error("Фото не загружено");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Можно загрузить только изображение");
  }

  if (file.size > MAX_SIZE) {
    throw new Error("Фото слишком большое (макс. 5 МБ)");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filename = `clock-${type}-${Date.now()}.jpg`;
  const dir = path.join(process.cwd(), "public", "uploads", "clock-photos");

  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);

  return `/uploads/clock-photos/${filename}`;
}

export function getPhotoFromForm(formData: FormData): File | null {
  const photo = formData.get("photo");
  if (
    photo &&
    typeof photo === "object" &&
    "size" in photo &&
    typeof (photo as File).size === "number" &&
    (photo as File).size > 0
  ) {
    return photo as File;
  }
  return null;
}
