import type { Dispatch } from "./types";
import type { CompanyInfo } from "./store";

const INR = (n: number) =>
  "Rs. " + new Intl.NumberFormat("en-IN").format(Math.round(Number(n) || 0));

// Render the full Goods Dispatch Memo onto a canvas at A4 portrait aspect.
// Pure Canvas 2D — safe for html-to-image style export and avoids oklch parsing.
export function renderMemoToCanvas(d: Dispatch, company: CompanyInfo): HTMLCanvasElement {
  // A4 at ~150 DPI-ish for crisp print/image quality.
  const W = 1240;
  const H = 1754;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const PRIMARY = "#1f4fc4";
  const TEXT = "#0b1220";
  const MUTED = "#5b6472";
  const BORDER = "#d5dbe6";
  const SOFT = "#eef2fb";

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = PRIMARY;
  ctx.fillRect(0, 0, W, 150);

  // Logo
  const drawHeaderText = () => {
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 40px Inter, Arial, sans-serif";
    ctx.textBaseline = "top";
    ctx.fillText(company.name || "SAHIL ROAD LINES", 180, 28);
    ctx.font = "400 20px Inter, Arial, sans-serif";
    ctx.fillText(company.address || "", 180, 78);
    ctx.font = "400 18px Inter, Arial, sans-serif";
    ctx.fillText(
      `Phone: ${company.phone || "-"}    GST: ${company.gst || "-"}`,
      180,
      108
    );
    // Memo number badge (right)
    ctx.textAlign = "right";
    ctx.font = "700 28px Inter, Arial, sans-serif";
    ctx.fillText(d.receiptNumber, W - 60, 40);
    ctx.font = "400 18px Inter, Arial, sans-serif";
    ctx.fillText(`Date: ${d.date}`, W - 60, 80);
    ctx.fillText(`Status: ${d.status}`, W - 60, 108);
    ctx.textAlign = "left";
  };

  const proceed = () => {
    // Sub-title bar
    ctx.fillStyle = SOFT;
    ctx.fillRect(0, 150, W, 46);
    ctx.fillStyle = PRIMARY;
    ctx.font = "700 22px Inter, Arial, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("GOODS DISPATCH MEMO", 60, 173);
    ctx.textBaseline = "top";

    // Sections
    let y = 220;

    const section = (title: string) => {
      ctx.fillStyle = PRIMARY;
      ctx.font = "700 16px Inter, Arial, sans-serif";
      ctx.fillText(title.toUpperCase(), 60, y);
      y += 22;
      ctx.strokeStyle = BORDER;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(W - 60, y);
      ctx.stroke();
      y += 14;
    };

    const row2 = (l1: string, v1: string, l2: string, v2: string) => {
      const colW = (W - 120) / 2;
      ctx.fillStyle = MUTED;
      ctx.font = "600 12px Inter, Arial, sans-serif";
      ctx.fillText(l1.toUpperCase(), 60, y);
      ctx.fillText(l2.toUpperCase(), 60 + colW, y);
      ctx.fillStyle = TEXT;
      ctx.font = "500 18px Inter, Arial, sans-serif";
      ctx.fillText(v1 || "—", 60, y + 18);
      ctx.fillText(v2 || "—", 60 + colW, y + 18);
      y += 52;
    };

    section("Dispatch Information");
    row2("Dispatch Memo #", d.receiptNumber, "Dispatch Date", d.date);
    row2("From", d.from || "—", "To", d.to || "—");

    section("Vehicle Information");
    row2("Truck Number", d.truckNumber, "Driver Name", d.driverName);
    row2("Lorry Owner", d.lorryOwnerName, "Paid At", d.paidAt || "—");

    section("Customer Information");
    row2("Consignor", d.consignor, "Consignee", d.consignee);

    section("Goods Information");
    row2("Material / Goods Description", d.article, "Weight (Tons)", String(d.weight));
    row2("Rate Per Ton", INR(d.ratePerTon), "Total", INR(d.netFreight));

    section("Payment Information");
    row2("Total", INR(d.netFreight), "Advance", INR(d.advance));
    row2("Balance", INR(d.balance), "Paid At", d.paidAt || "—");

    section("Expenses");
    row2("Commission", INR(d.commission), "Loading Charges", INR(d.loadingCharges));
    row2("TDS", INR(d.tds), "Local Driver Guide", INR(d.localDriverGuide));
    row2("Office Mamuli", INR(d.officeMamuli), "Total Expenses", INR(d.totalExpenses));

    section("Delivery & Status");
    row2("Status", d.status, "Delivery Date", d.deliveryDate || "Pending");

    section("Remarks");
    ctx.fillStyle = TEXT;
    ctx.font = "500 16px Inter, Arial, sans-serif";
    const remarks = d.remarks || "—";
    // wrap
    const words = remarks.split(/\s+/);
    let line = "";
    const maxW = W - 120;
    words.forEach((w) => {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW) {
        ctx.fillText(line, 60, y);
        y += 22;
        line = w;
      } else line = test;
    });
    if (line) { ctx.fillText(line, 60, y); y += 22; }
    y += 20;

    // Signature blocks
    const sigY = H - 200;
    const sigW = (W - 120) / 3;
    ctx.strokeStyle = BORDER;
    ["Prepared By", "Driver Signature", "Authorized Signature"].forEach((lbl, i) => {
      const x = 60 + i * sigW;
      ctx.beginPath();
      ctx.moveTo(x + 10, sigY + 60);
      ctx.lineTo(x + sigW - 30, sigY + 60);
      ctx.stroke();
      ctx.fillStyle = MUTED;
      ctx.font = "600 12px Inter, Arial, sans-serif";
      ctx.fillText(lbl.toUpperCase(), x + 10, sigY + 68);
    });

    // Footer
    ctx.fillStyle = MUTED;
    ctx.font = "400 12px Inter, Arial, sans-serif";
    ctx.fillText(
      `Generated: ${new Date().toLocaleString("en-IN")} — This is a computer-generated memo.`,
      60,
      H - 40
    );
    ctx.textAlign = "right";
    ctx.fillText(`For ${company.name || "SAHIL ROAD LINES"}`, W - 60, H - 40);
    ctx.textAlign = "left";
  };

  drawHeaderText();
  proceed();

  // Draw logo if available (async is fine, but we returned canvas already; caller should await via renderMemoAsync)
  return canvas;
}

export async function renderMemoAsync(d: Dispatch, company: CompanyInfo): Promise<HTMLCanvasElement> {
  const canvas = renderMemoToCanvas(d, company);
  if (company.logo) {
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const ctx = canvas.getContext("2d")!;
        // logo box 120x120 on left of header
        ctx.save();
        ctx.beginPath();
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(40, 20, 120, 110);
        const ratio = Math.min(110 / img.width, 100 / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        ctx.drawImage(img, 40 + (120 - w) / 2, 20 + (110 - h) / 2, w, h);
        ctx.restore();
        resolve();
      };
      img.onerror = () => resolve();
      img.src = company.logo;
    });
  }
  return canvas;
}

export async function downloadMemoPNG(d: Dispatch, company: CompanyInfo) {
  const canvas = await renderMemoAsync(d, company);
  const link = document.createElement("a");
  link.download = `${d.receiptNumber}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export async function downloadMemoPDF(d: Dispatch, company: CompanyInfo) {
  const canvas = await renderMemoAsync(d, company);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const img = canvas.toDataURL("image/png");
  pdf.addImage(img, "PNG", 0, 0, pageW, pageH);
  pdf.save(`${d.receiptNumber}.pdf`);
}
