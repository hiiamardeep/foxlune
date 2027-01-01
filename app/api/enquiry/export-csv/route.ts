import { apiRoute } from "../../../lib/api-route";
import { NextResponse } from "next/server";
import { database } from "../../../lib/db";
import { isAdmin, unauthorized } from "../../../lib/admin";

async function getHandler() {
  if (!(await isAdmin())) return unauthorized();
  try {
    const prisma = database();
    // Fetch all enquiries
    const enquiries = await prisma.enquiry.findMany({
      orderBy: { createdAt: "desc" },
    });

    // Define CSV columns
    const fields = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Business Name",
      "Service Requested",
      "Budget",
      "Message",
      "Status",
      "Source",
      "Created At",
      "Reference",
      "Next Follow-up (UTC)",
      "Deal Value (INR)",
      "Won At (UTC)",
      "Project",
      "Project Stage",
      "Target Date",
      "Delivery Cost (INR)",
    ];

    // Generate CSV manually
    const header = fields.join(",");
    const rows = enquiries.map((enquiry) => [
      enquiry.id,
      enquiry.name,
      enquiry.email,
      enquiry.phone || "",
      enquiry.businessName || "",
      enquiry.serviceRequested || "",
      enquiry.budget || "",
      enquiry.message || "",
      enquiry.status,
      enquiry.source,
      enquiry.createdAt.toISOString(),
      enquiry.reference,
      enquiry.followUpAt?.toISOString() || "",
      enquiry.dealValue?.toString() || "",
      enquiry.wonAt?.toISOString() || "",
      enquiry.projectName || "",
      enquiry.projectStage || "",
      enquiry.targetDate?.toISOString().slice(0, 10) || "",
      enquiry.deliveryCost?.toString() || "",
    ]);

    const quote = (cell: string) => {
      const safe = /^\s*[=+@-]/.test(cell) ? "'" + cell : cell;
      return '"' + safe.replaceAll('"', '""') + '"';
    };
    const csvContent = [header, ...rows.map((row) => row.map(quote).join(","))].join("\r\n");

    // Set response headers for CSV download
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    return new NextResponse(csvContent, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=foxlune-enquiries-${timestamp}.csv`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to export enquiries" }, { status: 500 });
  }
}

export const GET = apiRoute("/api/enquiry/export-csv", getHandler);
