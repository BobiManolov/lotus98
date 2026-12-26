/** Смаляване на снимка в браузъра, преди да бъде изпратена от формата за запитване. */
import { IMAGE_TARGET_SIZE } from "@/lib/contactUpload";

/** От най-доброто качество към най-малкия файл. Спираме на първото, което се побира. */
const STEPS = [
  { side: 2000, quality: 0.82 },
  { side: 1600, quality: 0.78 },
  { side: 1280, quality: 0.72 },
  { side: 1024, quality: 0.6 },
] as const;

/** <img>, а не createImageBitmap: завърта снимката според EXIF във всички браузъри. */
async function load(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

/** Връща по-малък JPG. Ако браузърът не може да прочете снимката, връща оригинала. */
export async function shrinkImage(file: File): Promise<File> {
  if (file.size <= IMAGE_TARGET_SIZE) return file;

  const url = URL.createObjectURL(file);
  const canvas = document.createElement("canvas");
  try {
    const img = await load(url);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    let best = file;
    for (const { side, quality } of STEPS) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      // Прозрачните части на PNG иначе стават черни в JPG.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob && blob.size < best.size) {
        best = new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.jpg`, { type: "image/jpeg" });
      }
      if (best.size <= IMAGE_TARGET_SIZE) break;
    }
    return best;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
    // Освобождава паметта веднага – важно за iPhone при няколко големи снимки.
    canvas.width = canvas.height = 0;
  }
}
