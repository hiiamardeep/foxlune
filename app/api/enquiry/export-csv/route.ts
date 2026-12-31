import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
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
      enquiry.message ? enquiry.message.replace(/,/g, ";") : "",
      enquiry.status,
      enquiry.source,
      enquiry.createdAt.toISOString(),
    ]);

    const csvContent = [header, ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");

    // Set response headers for CSV download
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename=foxlune-enquiries-${timestamp}.csv`,
      },
    });
  } catch (error: any) {
    console.error("CSV export error:", error);
    return NextResponse.json(
      { error: "Failed to export enquiries" },
      { status: 500 }
    );
  }
}