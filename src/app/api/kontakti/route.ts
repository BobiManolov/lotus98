import { CONTACTS } from "@/content/site";
import { ELAPSED_FIELD, TRAP_FIELD, looksLikeBot, readContactFields, validateContact } from "@/lib/contactForm";
import {
  MAX_FILES,
  MAX_TOTAL_SIZE,
  UPLOAD_ERRORS,
  detectType,
  formatFileSize,
  isAcceptedType,
  totalSize,
} from "@/lib/contactUpload";

/*
 * Броят запитвания от един IP адрес се ограничава с правило във Vercel Firewall, а не тук:
 * функциите нямат обща памет и брояч в кода не би работил. Виж „Contact form“ в README.md.
 */

/** Нужен е Node.js runtime — nodemailer не работи на edge. */
export const runtime = "nodejs";
export const maxDuration = 60;

/** Файловете плюс текста и служебните редове на заявката. */
const MAX_BODY_SIZE = MAX_TOTAL_SIZE + 400 * 1024;

type Attachment = { filename: string; content: Buffer; contentType: string };

function fail(status: number, error: string) {
  return Response.json({ ok: false, error }, { status });
}

/** Само техническата причина – без данните на клиента и без паролата. */
function mailErrorDetails(err: unknown) {
  const { code, command, responseCode, response, message } = (err ?? {}) as Record<string, unknown>;
  return { code, command, responseCode, response, message };
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length")) > MAX_BODY_SIZE) {
    return fail(413, UPLOAD_ERRORS.totalServer);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "Невалидна заявка. Моля, опитайте отново.");
  }

  // Не връщаме фалшив успех: ако по погрешка спрем истински клиент, той трябва да разбере.
  if (looksLikeBot(String(form.get(TRAP_FIELD) ?? ""), String(form.get(ELAPSED_FIELD) ?? ""))) {
    return fail(400, "Не успяхме да приемем запитването. Моля, опитайте отново след малко или ни се обадете.");
  }

  const fields = readContactFields(form);
  const [fieldError] = Object.values(validateContact(fields));
  if (fieldError) return fail(400, fieldError);
  const { name, email, phone, interest, message } = fields;

  // --- Проверка на файловете от страна на сървъра (не се доверяваме на клиента) ---
  const uploaded = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  if (uploaded.length > MAX_FILES) return fail(400, UPLOAD_ERRORS.count);
  if (totalSize(uploaded) > MAX_TOTAL_SIZE) return fail(413, UPLOAD_ERRORS.totalServer);

  const attachments: Attachment[] = [];
  for (const file of uploaded) {
    if (!isAcceptedType(file.name, file.type)) return fail(400, UPLOAD_ERRORS.type(file.name));
    const contentType = await detectType(file);
    if (!contentType) return fail(400, UPLOAD_ERRORS.content(file.name));
    attachments.push({
      filename: file.name,
      content: Buffer.from(await file.arrayBuffer()),
      contentType,
    });
  }

  // --- Изпращане на имейл ---
  // През Gmail, защото ABV отказва връзки от Vercel (554). Писмото пристига в пощата на офиса в ABV.
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, CONTACT_TO_EMAIL } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    // Изпращането не е конфигурирано — казваме го ясно, вместо да се правим, че е изпратено.
    return fail(503, "not_configured");
  }

  const text = [
    `Име: ${name}`,
    `Телефон: ${phone || "—"}`,
    `Имейл: ${email || "—"}`,
    `Интересува се от: ${interest || "—"}`,
    "",
    message,
    "",
    attachments.length
      ? `Прикачени файлове (${attachments.length}): ${attachments
          .map((a) => `${a.filename} (${formatFileSize(a.content.length)})`)
          .join(", ")}`
      : "Без прикачени файлове.",
  ].join("\n");

  try {
    const nodemailer = (await import("nodemailer")).default;
    const port = Number(SMTP_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
      // Ако пощата не отговаря, клиентът да не чака с минути.
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 25_000,
    });

    await transporter.sendMail({
      // Gmail приема за подател само собствения си адрес; отговорът отива до клиента чрез replyTo.
      from: `"Запитване от сайта" <${SMTP_USER}>`,
      to: CONTACT_TO_EMAIL || CONTACTS.officeLozenets.email,
      ...(email ? { replyTo: email } : {}),
      subject: `Запитване от сайта — ${name}${interest ? ` (${interest})` : ""}`,
      text,
      attachments,
    });
  } catch (err) {
    console.error("[kontakti] Изпращането на имейл се провали:", mailErrorDetails(err));
    return fail(502, "Запитването не беше изпратено. Моля, опитайте отново или ни се обадете.");
  }

  return Response.json({ ok: true });
}
