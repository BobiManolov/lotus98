/**
 * Общи правила за прикачените файлове към формата за контакт.
 * Използват се и от клиента (ContactForm), и от сървъра (/api/kontakti),
 * за да не се разминават ограниченията.
 */

const MB = 1024 * 1024;

export const MAX_FILES = 5;

/** Общо за всички файлове. Vercel не приема заявки над 4,5 MB, а в тях влиза и текстът. */
export const MAX_TOTAL_SIZE = 4 * MB;

/** До толкова смаляваме всяка снимка, за да се съберат и петте в общия размер. */
export const IMAGE_TARGET_SIZE = Math.floor(MAX_TOTAL_SIZE / MAX_FILES);

/** По-голяма снимка може да блокира браузъра на телефона, докато я смалява. */
export const MAX_ORIGINAL_IMAGE_SIZE = 40 * MB;

/** Позволени MIME типове: снимки (JPG, PNG, WEBP) и PDF. */
export const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

/** Позволени разширения. .jfif е JPG, както го записва Windows. */
export const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".jfif", ".png", ".webp", ".pdf"] as const;

/** Стойност за атрибута accept на <input type="file">. */
export const ACCEPT_ATTRIBUTE = [...ACCEPTED_MIME_TYPES, ...ACCEPTED_EXTENSIONS].join(",");

export function isAcceptedType(fileName: string, mimeType: string): boolean {
  const ext = fileName.toLowerCase().match(/\.[^.]+$/)?.[0];
  // Някои телефони подават снимка без разширение. Само тогава решава типът.
  return ext ? (ACCEPTED_EXTENSIONS as readonly string[]).includes(ext) : (ACCEPTED_MIME_TYPES as readonly string[]).includes(mimeType);
}

/** Толкова от началото на файла стига, за да се познае видът му. */
const HEAD_SIZE = 1024;

/** Видът според съдържанието, а не според името. null = не е снимка или PDF. */
export async function detectType(file: Blob): Promise<(typeof ACCEPTED_MIME_TYPES)[number] | null> {
  const bytes = new Uint8Array(await file.slice(0, HEAD_SIZE).arrayBuffer());
  const head = String.fromCharCode(...bytes);
  if (head.startsWith("\xff\xd8\xff")) return "image/jpeg";
  if (head.startsWith("\x89PNG\r\n\x1a\n")) return "image/png";
  if (head.startsWith("RIFF") && head.slice(8, 12) === "WEBP") return "image/webp";
  // Преди „%PDF-“ може да има няколко излишни байта.
  if (head.includes("%PDF-")) return "application/pdf";
  return null;
}

export const isPdf = (file: File) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

export const totalSize = (files: readonly File[]) => files.reduce((sum, file) => sum + file.size, 0);

/** Човешки четим размер — 1,4 MB, 640 KB и т.н. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < MB) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / MB).toFixed(1).replace(/\.0$/, "").replace(".", ",")} MB`;
}

const LIMIT = formatFileSize(MAX_TOTAL_SIZE);

export const UPLOAD_ERRORS = {
  type: (name: string) =>
    `„${name}“ не е позволен файл. Приемаме само снимки (JPG, PNG, WEBP) и PDF.`,
  content: (name: string) => `„${name}“ не се чете като снимка или PDF. Опитайте с друг файл.`,
  empty: (name: string) => `„${name}“ е празен файл.`,
  pdfSize: (name: string, size: number) =>
    `„${name}“ не е добавен, защото е ${formatFileSize(size)}. Всички файлове общо може да са до ${LIMIT}, а PDF не можем да смалим.`,
  imageSize: (name: string) =>
    `„${name}“ не е добавена, защото е твърде голяма и не успяхме да я смалим. Опитайте с друга снимка.`,
  total: (name: string) =>
    `„${name}“ не е добавен. С него файловете стават над ${LIMIT} общо. Махнете някой от другите или ни го изпратете отделно.`,
  totalServer: `Файловете са твърде големи. Общо може да са до ${LIMIT}.`,
  count: `Можете да прикачите най-много ${MAX_FILES} файла.`,
} as const;

export type FileValidationResult = {
  /** Файловете, преминали проверката. */
  accepted: File[];
  /** Съобщения за грешка на български. */
  errors: string[];
};

/**
 * Добавя нови файлове към вече избраните: проверява типа и броя, смалява снимките
 * с подадената функция и накрая проверява общия размер.
 * `isDuplicate` казва дали файлът вече е избран – след смаляване размерът му е друг.
 */
export async function prepareFiles(
  incoming: readonly File[],
  existing: readonly File[],
  shrink: (file: File) => Promise<File>,
  isDuplicate: (file: File) => boolean = () => false,
): Promise<FileValidationResult & { originals: File[] }> {
  const accepted: File[] = [];
  const originals: File[] = [];
  const errors: string[] = [];

  for (const file of incoming) {
    if (isDuplicate(file) || originals.some((f) => f.name === file.name && f.size === file.size)) continue;

    if (!isAcceptedType(file.name, file.type)) {
      errors.push(UPLOAD_ERRORS.type(file.name));
      continue;
    }
    if (file.size === 0) {
      errors.push(UPLOAD_ERRORS.empty(file.name));
      continue;
    }
    if (!(await detectType(file))) {
      errors.push(UPLOAD_ERRORS.content(file.name));
      continue;
    }
    if (existing.length + accepted.length >= MAX_FILES) {
      if (!errors.includes(UPLOAD_ERRORS.count)) errors.push(UPLOAD_ERRORS.count);
      continue;
    }

    let ready = file;
    if (isPdf(file)) {
      if (file.size > MAX_TOTAL_SIZE) {
        errors.push(UPLOAD_ERRORS.pdfSize(file.name, file.size));
        continue;
      }
    } else {
      if (file.size <= MAX_ORIGINAL_IMAGE_SIZE) ready = await shrink(file);
      if (ready.size > MAX_TOTAL_SIZE) {
        errors.push(UPLOAD_ERRORS.imageSize(file.name));
        continue;
      }
    }
    if (totalSize(existing) + totalSize(accepted) + ready.size > MAX_TOTAL_SIZE) {
      errors.push(UPLOAD_ERRORS.total(file.name));
      continue;
    }
    accepted.push(ready);
    originals.push(file);
  }

  return { accepted, errors, originals };
}
