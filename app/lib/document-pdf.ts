import PDFDocument from "pdfkit";
import { database } from "./db";
import { billNumber, state, total, type Bill } from "./billing";
import { stamp } from "./crm";
import { missing, privateHeaders, sharedDocs, toBill } from "./billing-server";

// The caller must check the admin session or pass the enquiry from a verified portal grant.
export async function documentPdf(id: string, scope: { admin: true } | { enquiryId: string }) {
  const record = await database().billingDocument.findFirst({
    where: "admin" in scope ? { id } : { id, enquiryId: scope.enquiryId, ...sharedDocs },
    include: { enquiry: { select: { name: true, businessName: true, email: true } } },
  });
  if (!record) return missing();
  const bill = toBill(record);
  const pdf = await draw(bill, record.enquiry);
  return new Response(new Uint8Array(pdf), {
    headers: {
      ...privateHeaders,
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + billNumber(bill) + '.pdf"',
    },
  });
}

const digits = (paise: number) =>
  (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ink = "#101e35",
  muted = "#536580",
  accent = "#ff803a";
const regular =
  process.cwd() + "/node_modules/@expo-google-fonts/noto-sans/400Regular/NotoSans_400Regular.ttf";
const bold = process.cwd() + "/node_modules/@expo-google-fonts/noto-sans/700Bold/NotoSans_700Bold.ttf";
const malayalam =
  process.cwd() +
  "/node_modules/@expo-google-fonts/noto-sans-malayalam/400Regular/NotoSansMalayalam_400Regular.ttf";

async function draw(bill: Bill, recipient: { name: string; businessName: string | null; email: string }) {
  const number = billNumber(bill),
    quote = bill.kind === "Quote";
  const doc = new PDFDocument({
    size: "A4",
    margin: 0,
    autoFirstPage: false,
    info: { Title: number, Author: "Foxlune" },
  });
  const buffers: Buffer[] = [];
  const data = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (b) => buffers.push(b));
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);
  });
  doc.registerFont("regular", regular).registerFont("bold", bold).registerFont("ml", malayalam);
  let page = 0,
    y = 0;
  function label(text: string, x: number, top: number, size = 10, color = ink, heavy = false, right = false) {
    doc
      .font(heavy ? "bold" : "regular")
      .fontSize(size)
      .fillColor(color);
    doc.text(text, right ? x - doc.widthOfString(text) : x, top, { lineBreak: false });
  }
  // Wrap client-entered text at word boundaries, falling back to grapheme clusters for long tokens.
  const clusters = new Intl.Segmenter("en", { granularity: "grapheme" });
  function lines(text: string, width: number, size: number, heavy = false) {
    const rows: { value: string; font: string }[][] = [[]];
    let used = 0;
    function append(value: string, font: string, w: number) {
      const row = rows.at(-1)!;
      if (!row.length && !value.trim()) return;
      if (row.at(-1)?.font === font) row.at(-1)!.value += value;
      else row.push({ value, font });
      used += w;
    }
    function newline() {
      rows.push([]);
      used = 0;
    }
    for (const word of text.replace(/\r/g, "").split(/(\n|[^\S\n]+)/)) {
      if (!word) continue;
      if (word === "\n") {
        newline();
        continue;
      }
      const parts = word
        .split(/([\u0D00-\u0D7F\u200C\u200D₹]+)/u)
        .filter(Boolean)
        .map((value) => {
          const font = /[\u0D00-\u0D7F₹]/u.test(value) ? "ml" : heavy ? "bold" : "regular";
          return { value, font, w: doc.font(font).fontSize(size).widthOfString(value) };
        });
      if (used + parts.reduce((a, b) => a + b.w, 0) > width && used) newline();
      for (const part of parts) {
        if (used + part.w <= width) append(part.value, part.font, part.w);
        else
          for (const { segment } of clusters.segment(part.value)) {
            const w = doc.font(part.font).fontSize(size).widthOfString(segment);
            if (w + used > width) newline();
            append(segment, part.font, w);
          }
      }
    }
    return rows;
  }
  function drawLine(row: ReturnType<typeof lines>[number], x: number, size: number, color = ink) {
    for (const { font, value } of row) {
      doc.font(font).fontSize(size).fillColor(color).text(value, x, y, { lineBreak: false });
      x += doc.widthOfString(value);
    }
    y += size * 1.6;
  }
  function sheet() {
    doc.addPage();
    doc.rect(0, 0, 596, 86).fill(ink).rect(0, 0, 596, 5).fill(accent);
    label("Foxlune", 42, 21, 23, "white", true);
    label("Kozhikode, Kerala, India", 43, 55, 9, "#c9d4e4");
    label(quote ? "Quotation" : "Invoice", 553, 22, 20, "white", true, true);
    label(number, 553, 54, 10, accent, true, true);
    doc.rect(42, 795, 511, 1).fill("#dce3ec");
    label("Foxlune    /    " + number + "    /    " + state(bill), 42, 805, 9, muted);
    label("Page " + ++page, 553, 805, 9, muted, false, true);
    y = 110;
  }
  function room(height: number) {
    if (y + height > 772) sheet();
  }
  function paragraph(text: string, size = 10, heavy = false, width = 507, color = ink) {
    for (const row of lines(text, width, size, heavy)) {
      room(size * 1.6);
      drawLine(row, 42, size, color);
    }
  }
  function tableHead() {
    doc.rect(42, y, 511, 29).fill("#eef2f7");
    label("Description", 50, y + 7, 9, muted, true);
    label("Qty", 328, y + 7, 9, muted, true, true);
    label("Rate (INR)", 431, y + 7, 9, muted, true, true);
    label("Amount (INR)", 545, y + 7, 9, muted, true, true);
    y += 37;
  }
  sheet();
  label(quote ? "PREPARED FOR" : "BILL TO", 42, y, 9, muted, true);
  label(state(bill).toUpperCase(), 553, y, 10, ink, true, true);
  label(
    (bill.issuedAt ? "Issued " : "Created as draft") + (bill.issuedAt ? stamp(bill.issuedAt) : ""),
    553,
    y + 23,
    10,
    muted,
    false,
    true,
  );
  label((quote ? "Valid until " : "Due ") + stamp(bill.dueDate), 553, y + 39, 10, ink, true, true);
  if (bill.paidAt || bill.decidedAt)
    label(state(bill) + " " + stamp((bill.paidAt || bill.decidedAt)!), 553, y + 55, 10, muted, false, true);
  y += 21;
  paragraph(recipient.businessName || recipient.name, 13, true, 292);
  if (recipient.businessName) paragraph(recipient.name, 10, false, 292);
  paragraph(recipient.email, 10, false, 292, muted);
  y = Math.max(y + 24, 214);
  paragraph(bill.title, 15, true);
  y += 15;
  room(100);
  tableHead();
  for (const line of bill.items) {
    const rows = lines(line.description, 228, 10);
    if (y + rows.length * 16 + 18 > 772) {
      sheet();
      tableHead();
    }
    label(String(line.quantity), 328, y, 10, ink, false, true);
    label(digits(line.rate), 431, y, 10, ink, false, true);
    label(digits(line.rate * line.quantity), 545, y, 10, ink, true, true);
    for (const row of rows) drawLine(row, 50, 10);
    y += 7;
    doc.rect(42, y, 511, 0.7).fill("#dce3ec");
    y += 10;
  }
  room(59);
  doc.roundedRect(42, y, 511, 44, 5).fill("#ffefdf");
  label("Total (INR)", 54, y + 12, 12, ink, true);
  label(digits(total(bill.items)), 541, y + 10, 15, ink, true, true);
  y += 66;
  if (bill.notes) {
    room(44);
    label("NOTES & TERMS", 42, y, 9, muted, true);
    y += 20;
    paragraph(bill.notes, 10, false, 508, ink);
  }
  doc.end();
  return data;
}
