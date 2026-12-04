// Draws a payment receipt as a PNG image (no extra libraries needed).
// Works for airtime, data, electricity and cable. Used by VTUPage.jsx.

const W = 600;
const PAD = 36;
const ORANGE = "#f97316";

const naira = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;

const wrap = (ctx, text, maxWidth) => {
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
};

export function buildReceiptCanvas(receipt) {
  const rows = (receipt.rows || []).filter((r) => r && r.value !== undefined && r.value !== null && r.value !== "");
  const measure = document.createElement("canvas").getContext("2d");

  // First pass: work out the height
  measure.font = "600 22px Arial, sans-serif";
  let rowsHeight = 0;
  const laid = rows.map((r) => {
    const lines = wrap(measure, r.value, W - PAD * 2 - 190);
    const h = Math.max(1, lines.length) * 28 + 22;
    rowsHeight += h;
    return { ...r, lines, h };
  });

  const tokenBlock = receipt.token ? 150 : 0;
  const H = 330 + rowsHeight + tokenBlock + 150;
  const scale = 2;
  const canvas = document.createElement("canvas");
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, 0, W, 110);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 34px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("OBISCO STORE", PAD, 52);
  ctx.font = "500 18px Arial, sans-serif";
  ctx.fillText("Payment Receipt", PAD, 82);
  ctx.textAlign = "right";
  ctx.font = "500 16px Arial, sans-serif";
  ctx.fillText("obisco.store", W - PAD, 52);

  // Status + amount
  ctx.textAlign = "center";
  ctx.fillStyle = "#16a34a";
  ctx.beginPath();
  ctx.arc(W / 2, 165, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(W / 2 - 12, 166);
  ctx.lineTo(W / 2 - 3, 176);
  ctx.lineTo(W / 2 + 13, 155);
  ctx.stroke();

  ctx.fillStyle = "#16a34a";
  ctx.font = "800 20px Arial, sans-serif";
  ctx.fillText("Transaction Successful", W / 2, 224);
  ctx.fillStyle = "#111827";
  ctx.font = "900 44px Arial, sans-serif";
  ctx.fillText(naira(receipt.amount), W / 2, 276);

  // Dashed divider
  const dash = (y) => {
    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(PAD, y);
    ctx.lineTo(W - PAD, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  dash(302);

  // Rows
  let y = 330;
  laid.forEach((r) => {
    ctx.textAlign = "left";
    ctx.fillStyle = "#6b7280";
    ctx.font = "500 20px Arial, sans-serif";
    ctx.fillText(r.label, PAD, y + 6);
    ctx.textAlign = "right";
    ctx.fillStyle = "#111827";
    ctx.font = "600 22px Arial, sans-serif";
    r.lines.forEach((ln, i) => ctx.fillText(ln, W - PAD, y + 6 + i * 28));
    y += r.h;
  });

  // Electricity token box
  if (receipt.token) {
    y += 4;
    ctx.fillStyle = "#fff7ed";
    ctx.strokeStyle = ORANGE;
    ctx.lineWidth = 2;
    const bx = PAD, bw = W - PAD * 2, bh = 118;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(bx, y, bw, bh, 14) : ctx.rect(bx, y, bw, bh);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#9a3412";
    ctx.font = "700 17px Arial, sans-serif";
    ctx.fillText("YOUR ELECTRICITY TOKEN", W / 2, y + 36);
    ctx.fillStyle = "#111827";
    let size = 34;
    ctx.font = `900 ${size}px "Courier New", monospace`;
    while (ctx.measureText(receipt.token).width > bw - 30 && size > 16) {
      size -= 2;
      ctx.font = `900 ${size}px "Courier New", monospace`;
    }
    ctx.fillText(receipt.token, W / 2, y + 82);
    y += bh + 20;
  }

  dash(y + 8);

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b7280";
  ctx.font = "500 17px Arial, sans-serif";
  ctx.fillText("Thank you for choosing Obisco Store", W / 2, y + 46);
  ctx.fillText("Need help? WhatsApp +234 814 567 4093", W / 2, y + 74);
  ctx.fillStyle = "#9ca3af";
  ctx.font = "500 14px Arial, sans-serif";
  ctx.fillText("Obisco Prime Limited · RC-9542773", W / 2, y + 100);

  return canvas;
}

const toBlob = (canvas) =>
  new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));

export async function downloadReceipt(receipt) {
  const canvas = buildReceiptCanvas(receipt);
  const blob = await toBlob(canvas);
  const name = `Obisco-receipt-${receipt.kind || "payment"}-${Date.now()}.png`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

// Opens the phone's share sheet (WhatsApp, Gallery, etc). Returns false if not supported.
export async function shareReceipt(receipt) {
  try {
    const canvas = buildReceiptCanvas(receipt);
    const blob = await toBlob(canvas);
    const file = new File([blob], `Obisco-receipt-${Date.now()}.png`, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "Obisco Store receipt" });
      return true;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return true; // user closed the share sheet
  }
  return false;
}

export const canShareFiles = () => {
  try {
    const f = new File(["x"], "x.png", { type: "image/png" });
    return !!(navigator.canShare && navigator.canShare({ files: [f] }));
  } catch {
    return false;
  }
};