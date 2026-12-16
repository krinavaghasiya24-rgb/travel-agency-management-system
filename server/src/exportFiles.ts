import { Router } from "express";
import { Workbook } from "exceljs";
import PDFDocument from "pdfkit";
import { pool } from "./db";
import { loadQuery } from "./sql";
import { fail } from "./http";

export const exportRouter = Router();

// Only these reports can be downloaded
const REPORTS = new Map<string, string>([
  ["revenue-by-destination", "report_revenue_by_destination"],
  ["monthly-growth", "report_monthly_growth"],
  ["agent-leaderboard", "report_agent_leaderboard"],
  ["repeat-customers", "report_repeat_customer_rate"],
  ["frequent-customers", "report_frequent_customers"],
  ["seat-utilisation-packages", "report_seat_utilisation_packages"],
  ["seat-utilisation-departures", "report_seat_utilisation_departures"],
  ["package-ratings", "report_package_ratings"],
]);

interface Report {
  headers: string[];
  rows: Record<string, unknown>[];
}

function cellText(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function cellValue(v: unknown): string | number {
  const text = cellText(v);
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : text;
}

function title(header: string): string {
  return header.replace(/_/g, " ");
}

async function loadReport(name: string): Promise<Report | null> {
  const file = REPORTS.get(name);
  if (!file) return null;
  const result = await pool.query<Record<string, unknown>>(loadQuery(file));
  return { headers: result.fields.map((f) => f.name), rows: result.rows };
}

exportRouter.get("/reports/xlsx/:name", async (req, res) => {
  const name = req.params.name;
  try {
    const report = await loadReport(name);
    if (!report) {
      res.status(404).json({ error: "Unknown report" });
      return;
    }
    const workbook = new Workbook();
    const sheet = workbook.addWorksheet("Report");
    sheet.columns = report.headers.map((h) => ({ header: title(h), key: h, width: 20 }));
    sheet.getRow(1).font = { bold: true };
    for (const row of report.rows) {
      const values: Record<string, string | number> = {};
      for (const h of report.headers) values[h] = cellValue(row[h]);
      sheet.addRow(values);
    }
    const buffer = await workbook.xlsx.writeBuffer();
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader("Content-Disposition", `attachment; filename="${name}.xlsx"`);
    res.send(Buffer.from(buffer));
  } catch (err: unknown) {
    fail(res, err);
  }
});

exportRouter.get("/reports/pdf/:name", async (req, res) => {
  const name = req.params.name;
  try {
    const report = await loadReport(name);
    if (!report) {
      res.status(404).json({ error: "Unknown report" });
      return;
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${name}.pdf"`);

    const doc = new PDFDocument({ margin: 36, size: "A4", layout: "landscape" });
    doc.pipe(res);
    doc.font("Helvetica-Bold").fontSize(15).text(`TravelEase report: ${name.replace(/-/g, " ")}`);
    doc.font("Helvetica").fontSize(9).fillColor("#666666");
    doc.text(`Created ${new Date().toLocaleString("en-IN")}`);
    doc.moveDown();
    doc.fillColor("#000000");

    const left = 36;
    const colWidth = (doc.page.width - 72) / report.headers.length;
    let y = doc.y;

    const drawRow = (cells: string[], bold: boolean): void => {
      if (y > doc.page.height - 60) {
        doc.addPage();
        y = 36;
      }
      doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(8);
      cells.forEach((cell, i) => {
        doc.text(cell, left + i * colWidth, y, { width: colWidth - 6, height: 11, ellipsis: true });
      });
      y += 15;
    };

    drawRow(report.headers.map(title), true);
    for (const row of report.rows) {
      drawRow(report.headers.map((h) => cellText(row[h])), false);
    }
    doc.end();
  } catch (err: unknown) {
    fail(res, err);
  }
});

// END