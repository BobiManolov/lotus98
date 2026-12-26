/** PDF файлът с офертата. Библиотеката и шрифтът се зареждат от самия сайт, чак когато клиентът натисне бутона. */
import { CONTACTS, SITE } from "@/content/site";
import { BIG_WING_NOTE } from "@/content/dogramaLimits";
import { euro, FAR_NOTE, type OfferDoc } from "@/lib/dogramaOffer";
import type { Content, TableCell, TDocumentDefinitions } from "pdfmake/interfaces";

async function logoDataUrl(): Promise<string> {
  const blob = await (await fetch("/images/logo/logo-offer.png")).blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function downloadOfferPdf(doc: OfferDoc): Promise<void> {
  const [pdfMakeModule, fontsModule, logo] = await Promise.all([
    import("pdfmake/build/pdfmake"),
    import("pdfmake/build/vfs_fonts"),
    logoDataUrl(),
  ]);
  const pdfMake = pdfMakeModule.default ?? pdfMakeModule;
  pdfMake.addVirtualFileSystem(fontsModule.default ?? fontsModule);
  await pdfMake.createPdf(definition(doc, logo)).download(`oferta-lotos98-${doc.number}.pdf`);
}

const BRAND = "#143e4a";
const GRAY = "#475569";

/** Дълга дума без интервали (например линк в бележката) се пренася – иначе избутва цените извън листа. */
const wrap = (text: string): Content[] =>
  text.split(/(\S{40,})/).map((part) => (/^\S{40,}$/.test(part) ? { text: part, wordBreak: "break-all" } : { text: part }));

export function definition(doc: OfferDoc, logo: string): TDocumentDefinitions {
  const { officeLozenets: office, production } = CONTACTS;

  const rows: TableCell[][] = doc.items.map((item, i) => [
    {
      stack: [
        { text: `${i + 1}. ${item.title}`, bold: true },
        ...item.lines.map((line): Content => ({ text: wrap(line), fontSize: 9, bold: line === BIG_WING_NOTE })),
        ...(item.parts ? [{ text: `При 100% аванс: ${item.parts}`, fontSize: 8, color: GRAY, margin: [0, 2, 0, 0] } as Content] : []),
      ],
    },
    { text: euro(item.price50), alignment: "right", noWrap: true },
    { text: euro(item.price100), alignment: "right", bold: true, noWrap: true },
  ]);

  const totals: TableCell[][] = [
    ...(doc.area ? [["Обща площ на дограмата", { text: doc.area, alignment: "right" }] as TableCell[]] : []),
    [{ text: wrap(doc.transport.label) }, { text: doc.transport.value, alignment: "right" }],
    ...(doc.total
      ? ([
          ["Общо при 50% аванс", { text: euro(doc.total.price50), alignment: "right", bold: true }],
          [
            { text: "Общо при 100% аванс", bold: true, fontSize: 13, color: BRAND },
            { text: euro(doc.total.price100), alignment: "right", bold: true, fontSize: 13, color: BRAND },
          ],
        ] as TableCell[][])
      : ([[{ text: FAR_NOTE, bold: true, fontSize: 11, color: BRAND, colSpan: 2 }, ""]] as TableCell[][])),
  ];

  return {
    info: { title: `${doc.title} № ${doc.number}`, author: SITE.name },
    pageSize: "A4",
    pageMargins: [40, 36, 40, 44],
    defaultStyle: { font: "Roboto", fontSize: 10, lineHeight: 1.15 },
    footer: (page, pages) => ({
      text: `${SITE.name} · ${doc.title} № ${doc.number} · стр. ${page} от ${pages}`,
      alignment: "center",
      fontSize: 8,
      color: GRAY,
      margin: [0, 14, 0, 0],
    }),
    content: [
      {
        columns: [
          {
            width: "*",
            stack: [
              { image: logo, width: 150 },
              {
                text: [
                  `${office.addressLines.join(", ")}\n${production.addressLines.join(", ")}\n`,
                  `${[...office.phones, ...production.phones].join(" · ")} · ${office.email}`,
                ],
                fontSize: 8,
                color: GRAY,
                margin: [0, 6, 0, 0],
              },
            ],
          },
          {
            width: "auto",
            alignment: "right",
            stack: [
              { text: doc.title, fontSize: 16, bold: true, color: BRAND },
              `№ ${doc.number} · ${doc.date}`,
              ...doc.client.map((c) => ({ text: wrap(`${c.label}: ${c.value}`), fontSize: 9 })),
            ],
          },
        ],
        columnGap: 24,
      },
      {
        margin: [0, 14, 0, 0],
        table: {
          headerRows: 1,
          dontBreakRows: true,
          widths: ["*", 62, 66],
          body: [
            [
              { text: "Изделие", bold: true, color: "#ffffff", fontSize: 9 },
              { text: "При 50% аванс", bold: true, color: "#ffffff", fontSize: 9, alignment: "right" },
              { text: "При 100% аванс", bold: true, color: "#ffffff", fontSize: 9, alignment: "right" },
            ],
            ...rows,
          ],
        },
        layout: {
          fillColor: (row) => (row === 0 ? BRAND : null),
          hLineWidth: (i) => (i < 2 ? 0 : 0.5),
          hLineColor: () => "#cbd5e1",
          vLineWidth: () => 0,
          paddingTop: () => 5,
          paddingBottom: () => 5,
        },
      },
      {
        margin: [180, 12, 0, 0],
        unbreakable: true,
        table: { widths: ["*", "auto"], body: totals },
        layout: {
          hLineWidth: (i, node) => (i === node.table.body.length - 1 || i === node.table.body.length ? 1 : 0),
          hLineColor: () => BRAND,
          vLineWidth: () => 0,
        },
      },
      {
        margin: [0, 16, 0, 0],
        fontSize: 8.5,
        stack: doc.conditions.map((c) => ({
          text: [{ text: `${c.title}: `, bold: true }, c.text],
          margin: [0, 0, 0, 4],
        })),
      },
    ],
  };
}
