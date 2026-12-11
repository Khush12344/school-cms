import { type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { classLabel, ENQUIRY_STATUS_LABELS, isEnquiryStatus } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

function csvCell(value: string): string {
  // Prevent spreadsheet formula injection and escape quotes.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Downloads enquiries as CSV (opens in Excel). Accepts the same ?class=&status= filters as the CRM page. */
export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return new Response("Please log in again.", { status: 401 });

  const classFilter = request.nextUrl.searchParams.get("class") ?? "";
  const statusFilter = request.nextUrl.searchParams.get("status") ?? "";
  const where: Prisma.AdmissionEnquiryWhereInput = { schoolId: admin.schoolId };
  if (classFilter) where.classApplying = classFilter;
  if (isEnquiryStatus(statusFilter)) where.status = statusFilter;

  const rows = await prisma.admissionEnquiry.findMany({ where, orderBy: { createdAt: "desc" } });

  const header = ["Date", "Student Name", "Class", "Parent / Guardian", "Mobile", "Village / Locality", "Status", "Notes"];
  const lines = [header.map(csvCell).join(",")];
  for (const row of rows) {
    lines.push(
      [
        formatDate(row.createdAt),
        row.studentName,
        classLabel(row.classApplying),
        row.parentName,
        row.mobile,
        row.locality,
        ENQUIRY_STATUS_LABELS[row.status],
        row.notes,
      ]
        .map(csvCell)
        .join(","),
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  // BOM so Excel reads Kannada text as UTF-8.
  return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="admission-enquiries-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
