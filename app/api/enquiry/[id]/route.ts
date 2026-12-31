import { NextResponse } from "next/server";
import { database } from "../../../lib/db";
import { isAdmin, unauthorized } from "../../../lib/admin";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return unauthorized();
  try {
    const prisma = database();
    const status = (await request.json().catch(() => null))?.status;

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
      );
    }

    // Valid statuses
    const validStatuses = [
      "New",
      "Contacted",
      "Interested",
      "Proposal Sent",
      "Negotiation",
      "Won",
      "Lost",
    ];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.update({
      where: { id: (await params).id },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      enquiry,
      message: "Enquiry status updated successfully",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update enquiry status" },
      { status: 500 }
    );
  }
}
