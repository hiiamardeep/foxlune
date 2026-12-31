import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// In-memory store for demo purposes (in production, use the database)
// This prevents duplicate submissions during development
const submittedEnquiries = new Set();

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      businessName,
      serviceRequested,
      budget,
      message,
    } = body;

    // Validation
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required" },
        { status: 400 }
      );
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Prevent duplicate submissions (same name + email + message within 1 minute)
    const submissionKey = `${name}|${email}|${message}`;
    const now = Date.now();
    // Check if this exact submission was made in the last minute
    for (const key of submittedEnquiries.keys()) {
      const [submittedName, submittedEmail, submittedMessage, timestamp] = key.split("|");
      if (
        submittedName === name &&
        submittedEmail === email &&
        submittedMessage === message &&
        now - parseInt(timestamp) < 60000
      ) {
        return NextResponse.json(
          { error: "Duplicate submission detected. Please wait before submitting again." },
          { status: 409 }
        );
      }
    }

    // Generate unique enquiry reference
    const enquiryReference = `FXL${Date.now().toString(36).toUpperCase()}${Math.random()
      .toString(36)
      .substring(2, 8).toUpperCase()}`;

    // Save to database
    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        email,
        phone,
        businessName,
        serviceRequested,
        budget,
        message,
        status: "New",
        source: "website",
        reference: enquiryReference,
      },
    });

    // Add to in-memory store for duplicate prevention
    submittedEnquiries.add(`${enquiryReference}|${now}`);

    // TODO: Send email notification via Resend
    // await resendEnquiryNotification(enquiry);

    return NextResponse.json(
      {
        success: true,
        enquiry,
        message: "Enquiry submitted successfully",
        reference: enquiryReference,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Enquiry API error:", error);

    // Handle duplicate error from database
    if (error.code === "P2003" || error.message?.includes("unique constraint")) {
      return NextResponse.json(
        { error: "A similar enquiry has already been submitted. Please contact us directly." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to submit enquiry. Please try again." },
      { status: 500 }
    );
  }
}