/**
 * Общи правила за прикачените файлове към формата за контакт.
 * Използват се и от клиента (ContactForm), и от сървъра (/api/kontakti),
 * за да не се разминават ограниченията.
 */

export const MAX_FILES = 5;
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

/** Позволени MIME типове: снимки (JPG, PNG, WEBP) и PDF. */
export const ACCEPTED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

/** Разширения — резервна проверка, когато браузърът не подаде MIME тип. */
export const ACCEPTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"] as const;

/** Стойност за атрибута accept на <input type="file">. */
export const ACCEPT_ATTRIBUTE = [...ACCEPTED_MIME_TYPES, ...ACCEPTED_EXTENSIONS].join(",");

export function isAcceptedType(fileName: string, mimeType: string): boolean {
  if ((ACCEPTED_MIME_TYPES as readonly string[]).includes(mimeType)) return true;
  const lower = fileName.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/** Човешки четим размер — 1.4 MB, 640 KB и т.н. */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const UPLOAD_ERRORS = {
  type: (name: string) =>
    `„${name}“ не е позволен файл. Приемаме само снимки (JPG, PNG, WEBP) и PDF.`,
  size: (name: string) =>
    `„${name}“ е твърде голям. Максималният размер за един файл е ${formatFileSize(MAX_FILE_SIZE)}.`,
  count: `Можете да прикачите най-много ${MAX_FILES} файла.`,
} as const;

export type FileValidationResult = {
  /** Файловете, преминали проверката. */
  accepted: File[];
  /** Съобщения за грешка на български. */
  errors: string[];
};

/**
 * Проверява нови файлове спрямо вече избраните (тип, размер, общ брой).
 * Дубликати (същото име и размер) се пропускат мълчаливо.
 */
export function validateFiles(incoming: File[], existing: File[] = []): FileValidationResult {
  const accepted: File[] = [];
  const errors: string[] = [];

  for (const file of incoming) {
    const isDuplicate = [...existing, ...accepted].some(
      (f) => f.name === file.name && f.size === file.size,
    );
    if (isDuplicate) continue;

    if (!isAcceptedType(file.name, file.type)) {
      errors.push(UPLOAD_ERRORS.type(file.name));
      continue;
    }
    if (file.size > MAX_FILE_SIZE) {
      errors.push(UPLOAD_ERRORS.size(file.name));
      continue;
    }
    if (existing.length + accepted.length >= MAX_FILES) {
      if (!errors.includes(UPLOAD_ERRORS.count)) errors.push(UPLOAD_ERRORS.count);
      continue;
    }
    accepted.push(file);
  }

  return { accepted, errors };
}
