/** Формата за запитване: полета, файлове и писмото, което стига до пощата. */
import assert from "node:assert/strict";
import { createServer, type Server } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import type { AddressInfo } from "node:net";
import { POST } from "@/app/api/kontakti/route";
import { ELAPSED_FIELD, MIN_FILL_MS, TRAP_FIELD, validateContact, type ContactFields } from "@/lib/contactForm";
import { MAX_FILES, MAX_TOTAL_SIZE, formatFileSize, prepareFiles } from "@/lib/contactUpload";
import { emptyWindow } from "@/lib/dogramaForm";
import { buildOfferDoc, emptyOffer, offerToText, type OfferItem } from "@/lib/dogramaOffer";

const fields = (patch: Partial<ContactFields> = {}): ContactFields => ({ name: "Иван", email: "", phone: "0888 123 456", interest: "", message: "Здравейте", ...patch });

// ── Полета ───────────────────────────────────────────────────────────────────

test("достатъчен е само телефон или само имейл", () => {
  assert.deepEqual(validateContact(fields()), {});
  assert.deepEqual(validateContact(fields({ phone: "", email: "ivan@abv.bg" })), {});
  assert.deepEqual(Object.keys(validateContact(fields({ phone: "" }))), ["phone"]);
});

test("празна форма, грешен имейл, грешен телефон и непознат избор дават грешка", () => {
  assert.deepEqual(Object.keys(validateContact(fields({ name: "", phone: "", message: "" }))), ["name", "phone", "message"]);
  for (const email of ["ivan", "ivan@abv", "ivan @abv.bg", "a@b.bg, c@d.bg", "a@example..bg", "a@b.bg/", "a@b.bg.", "a@-b.bg", ".a@b.bg", "a..b@c.bg", "a@b@c.bg", "a@b.b"]) assert.ok(validateContact(fields({ email })).email, email);
  for (const phone of ["123", "123456", "0888 12 345", "+359 888 12 345", "02 963 36", "000000000", "+359 000 000 000", "1111111111"]) assert.ok(validateContact(fields({ phone })).phone, phone);
  for (const email of ["ivan.petrov+dograma@mail.example.co.uk", "i_p-98@abv.bg", "иван@пример.бг"]) assert.equal(validateContact(fields({ email })).email, undefined, email);
  for (const phone of ["0888123456", "+359 888 123 456", "00359888123456", "02 123 45 67", "+359 2 123 45 67", "0888 123 456 / 0889 123 456", "+44 20 7946 0958", "+1 212 555 0100", "0030 21 0123 4567"])
    assert.equal(validateContact(fields({ phone })).phone, undefined, phone);
  assert.ok(validateContact(fields({ interest: "Покриви" })).interest);
});

// ── Файлове ──────────────────────────────────────────────────────────────────

const JPG = "\xff\xd8\xff\xe0";
const PDF = "%PDF-1.4\n";
const latin1 = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
/** Файл с истинско начало на JPG или PDF, допълнен с нули до размера. */
function file(name: string, size: number, type = "image/jpeg", head = type === "application/pdf" ? PDF : JPG) {
  const bytes = new Uint8Array(size);
  bytes.set(latin1(head).slice(0, size));
  return new File([bytes], name, { type });
}
const MB = 1024 * 1024;
const noShrink = async (f: File) => f;

test("снимките се смаляват, а PDF над лимита се отказва", async () => {
  const shrunk = await prepareFiles([file("a.jpg", 9 * MB)], [], async (f) => file(f.name, MB / 2));
  assert.equal(shrunk.accepted[0].size, MB / 2);
  const pdf = await prepareFiles([file("плик.pdf", 5 * MB, "application/pdf")], [], noShrink);
  assert.equal(pdf.accepted.length, 0);
  assert.match(pdf.errors[0], /Файлът надхвърля лимита от 4 MB.*„плик\.pdf“ е 5 MB/);
});

test("общият размер, броят и видът на файловете са ограничени", async () => {
  const total = await prepareFiles([file("b.pdf", 3 * MB, "application/pdf")], [file("a.pdf", 2 * MB, "application/pdf")], noShrink);
  assert.equal(total.accepted.length, 0);
  assert.match(total.errors[0], /над 4 MB общо/);
  const many = await prepareFiles(Array.from({ length: 7 }, (_, i) => file(`${i}.jpg`, 10)), [], noShrink);
  assert.equal(many.accepted.length, MAX_FILES);
  assert.equal(many.errors.length, 1);
  assert.equal((await prepareFiles([file("x.exe", 10, "")], [], noShrink)).accepted.length, 0);
  assert.equal(formatFileSize(1.44 * MB), "1,4 MB");
});

test("файл се приема само ако и името, и съдържанието са на снимка или PDF", async () => {
  const accepted = async (f: File) => (await prepareFiles([f], [], noShrink)).accepted.length === 1;
  const webp = "RIFF\x10\0\0\0WEBPVP8 ";
  const png = "\x89PNG\r\n\x1a\n";
  for (const good of [file("a.JPG", 50), file("a.jfif", 50), file("a.png", 50, "image/png", png), file("a.webp", 50, "image/webp", webp), file("a.pdf", 50, "application/pdf"), file("1000012345", 50)])
    assert.ok(await accepted(good), good.name);
  // Програма, представена за снимка: по тип, по разширение и без разширение.
  for (const evil of [file("a.exe", 50, "image/jpeg"), file("a.exe", 50, "image/jpeg", "MZ"), file("a.jpg", 50, "image/jpeg", "MZ"), file("a", 50, "image/jpeg", "MZ"), file("a.jpg.html", 50)])
    assert.equal(await accepted(evil), false, evil.name);
});

// ── Сървърът и писмото ───────────────────────────────────────────────────────

let smtp: Server;
let mails: string[] = [];

/** Малък пощенски сървър в паметта: приема всяко писмо и го запомня. */
function fakeSmtp(): Server {
  return createServer((socket) => {
    let buffer = "";
    let inData = false;
    socket.write("220 test ESMTP\r\n");
    socket.on("error", () => {});
    socket.on("data", (chunk) => {
      buffer += chunk.toString("latin1");
      for (;;) {
        const end = buffer.indexOf(inData ? "\r\n.\r\n" : "\r\n");
        if (end < 0) return;
        const part = buffer.slice(0, end);
        buffer = buffer.slice(end + (inData ? 5 : 2));
        if (inData) {
          mails.push(part);
          inData = false;
          socket.write("250 OK\r\n");
        } else if (/^EHLO/i.test(part)) socket.write("250-test\r\n250 AUTH PLAIN\r\n");
        else if (/^AUTH/i.test(part)) socket.write("235 OK\r\n");
        else if (/^DATA/i.test(part)) {
          inData = true;
          socket.write("354 Go\r\n");
        } else if (/^QUIT/i.test(part)) socket.end("221 Bye\r\n");
        else socket.write("250 OK\r\n");
      }
    });
  });
}

before(async () => {
  smtp = fakeSmtp();
  await new Promise<void>((resolve) => smtp.listen(0, "127.0.0.1", resolve));
});
after(() => smtp.close());
beforeEach(() => {
  mails = [];
  Object.assign(process.env, {
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String((smtp.address() as AddressInfo).port),
    SMTP_USER: "test@example.com",
    SMTP_PASSWORD: "test",
    CONTACT_TO_EMAIL: "office@example.com",
  });
});

function send(patch: Record<string, string> = {}, files: File[] = []) {
  const fd = new FormData();
  for (const [key, value] of Object.entries({ ...fields(), [TRAP_FIELD]: "", [ELAPSED_FIELD]: String(MIN_FILL_MS), ...patch })) fd.set(key, value);
  for (const f of files) fd.append("files", f);
  return POST(new Request("http://localhost/api/kontakti", { method: "POST", body: fd }));
}

const header = (mail: string, name: string) => mail.match(new RegExp(`^${name}: (.*)$`, "im"))?.[1];

/** Текстът на писмо без прикачени файлове. */
function bodyText(mail: string): string {
  const split = mail.indexOf("\r\n\r\n");
  const body = mail.slice(split + 4);
  const encoding = header(mail, "Content-Transfer-Encoding")?.trim();
  if (encoding === "base64") return Buffer.from(body, "base64").toString("utf8");
  assert.equal(encoding, "quoted-printable");
  const bytes = body.replace(/^\.\./gm, ".").replace(/=\r\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  return Buffer.from(bytes, "latin1").toString("utf8");
}

test("само с телефон писмото се праща без Reply-To, а с имейл – с Reply-To", async () => {
  assert.equal((await send({ interest: "Комарници" })).status, 200);
  assert.equal(header(mails[0], "Reply-To"), undefined);
  assert.match(bodyText(mails[0]), /Телефон: 0888 123 456\r?\nИмейл: —\r?\nИнтересува се от: Комарници/);
  assert.equal((await send({ email: "ivan@abv.bg" })).status, 200);
  assert.equal(header(mails[1], "Reply-To")?.trim(), "ivan@abv.bg");
});

test("оферта с 30 позиции от калкулатора стига цяла до пощата, само с телефон", async () => {
  const items = Array.from({ length: 30 }, (_, i): OfferItem => ({
    id: String(i),
    kind: "window",
    form: { ...emptyWindow(), width: String(900 + i * 71), height: "1400", count: String(1 + (i % 3)) },
  }));
  const offer = offerToText(buildOfferDoc({ ...emptyOffer(), number: "1", items }, new Date(2026, 11, 26)), { withClient: false });
  const message = `Здравейте!\n\n${offer}`;
  assert.equal((await send({ message })).status, 200);
  const received = bodyText(mails[0]).replace(/\r\n/g, "\n");
  assert.ok(received.includes(message), "текстът в писмото е различен от изпратения");
  assert.match(received, /^30\. /m);
});

test("файловете се проверяват и на сървъра", async () => {
  assert.equal((await send({}, [file("план.pdf", MAX_TOTAL_SIZE, "application/pdf")])).status, 200);
  assert.equal((await send({}, [file("a.jpg", 2.5 * MB), file("b.jpg", 1.6 * MB)])).status, 413);
  assert.equal((await send({}, [file("x.exe", 10, "application/x-msdownload")])).status, 400);
  assert.equal((await send({}, [file("x.exe", 10, "image/jpeg")])).status, 400);
  assert.equal((await send({}, [file("x.jpg", 10, "image/jpeg", "MZ")])).status, 400);
  assert.equal((await send({}, Array.from({ length: 6 }, (_, i) => file(`${i}.jpg`, 10)))).status, 400);
  assert.equal(mails.length, 1);
});

test("ботовете са спрени: скрито поле, твърде бързо или без време", async () => {
  assert.equal((await send({ [TRAP_FIELD]: "https://spam.example" })).status, 400);
  assert.equal((await send({ [ELAPSED_FIELD]: "500" })).status, 400);
  assert.equal((await send({ [ELAPSED_FIELD]: "" })).status, 400);
  assert.equal(mails.length, 0);
});

test("липсваща парола и недостъпна поща дават ясен отказ", async (t) => {
  t.mock.method(console, "error", () => {});
  process.env.SMTP_PASSWORD = "";
  assert.equal((await send()).status, 503);
  process.env.SMTP_PASSWORD = "test";
  process.env.SMTP_PORT = "1";
  assert.equal((await send()).status, 502);
});
