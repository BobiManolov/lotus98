import { CONTACTS } from "@/content/site";
import {
  MAX_FILES,
  MAX_FILE_SIZE,
  UPLOAD_ERRORS,
  formatFileSize,
  isAcceptedType,
} from "@/lib/contactUpload";

/** Нужен е Node.js runtime — nodemailer не работи на edge. */
export const runtime = "nodejs";

type Attachment = { filename: string; content: Buffer; contentType: string };

function badRequest(error: string) {
  return Response.json({ ok: false, error }, { status: 400 });
}

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return badRequest("Невалидна заявка. Моля, опитайте отново.");
  }

  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  if (!name || !email || !message) {
    return badRequest("Моля, попълнете име, имейл и съобщение.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return badRequest("Моля, въведете валиден имейл адрес.");
  }

  // --- Проверка на файловете от страна на сървъра (не се доверяваме на клиента) ---
  const uploaded = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  if (uploaded.length > MAX_FILES) {
    return badRequest(UPLOAD_ERRORS.count);
  }

  const attachments: Attachment[] = [];
  for (const file of uploaded) {
    if (!isAcceptedType(file.name, file.type)) {
      return badRequest(UPLOAD_ERRORS.type(file.name));
    }
    if (file.size > MAX_FILE_SIZE) {
      return badRequest(UPLOAD_ERRORS.size(file.name));
    }
    attachments.push({
      filename: file.name,
      content: Buffer.from(await file.arrayBuffer()),
      contentType: file.type || "application/octet-stream",
    });
  }

  // --- Изпращане на имейл ---
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, CONTACT_TO_EMAIL } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD) {
    // Изпращането не е конфигурирано — казваме го ясно, вместо да се правим, че е изпратено.
    return Response.json(
      { ok: false, error: "not_configured", attachmentCount: attachments.length },
      { status: 503 },
    );
  }

  const to = CONTACT_TO_EMAIL || CONTACTS.officeLozenets.email;
  const text = [
    `Име: ${name}`,
    `Имейл: ${email}`,
    `Телефон: ${phone || "—"}`,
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
    const port = Number(SMTP_PORT) || 587;
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
    });

    await transporter.sendMail({
      from: `"Запитване от сайта" <${SMTP_USER}>`,
      to,
      replyTo: email,
      subject: `Запитване от сайта — ${name}`,
      text,
      attachments,
    });
  } catch (err) {
    console.error("[kontakti] Изпращането на имейл се провали:", err);
    return Response.json(
      { ok: false, error: "Изпращането се провали. Моля, опитайте отново или ни пишете директно." },
      { status: 502 },
    );
  }

  return Response.json({ ok: true });
}
