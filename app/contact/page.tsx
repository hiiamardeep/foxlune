"use client";

import { useState } from "react";
import Link from "next/link";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    "idle"
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    businessName: "",
    service: "digital-marketing",
    budget: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Set submitting state
    setStatus("submitting");

    try {
      // Send to API route
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          source: "website",
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit enquiry");
      }

      const data = await response.json();
      setStatus("success");

      // Reset form after a short delay
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          phone: "",
          businessName: "",
          service: "digital-marketing",
          budget: "",
          message: "",
        });
        setStatus("idle");
      }, 3000);
    } catch (error: any) {
      console.error("Enquiry submission error:", error);
      setStatus("error");

      // Reset to idle after delay
      setTimeout(() => {
        setStatus("idle");
      }, 5000);
    }
  };

  return (
    <main className="pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-foxOrange/10 text-foxOrange text-sm font-manrope font-medium rounded-full mb-6">
            Contact Us
          </span>
          <h2 className="font-manrope font-bold text-4xl text-midnightNavy">
            Let's Discuss Your Growth
          </h2>
        </div>

        {/* Status Message */}
        {status === "success" && (
          <div className="bg-success/10 border border-success/20 rounded-2xl p-6 mb-8 text-center">
            <p className="text-success text-sm font-medium">
              Thank you! Your enquiry has been submitted successfully. We'll get back to you
              within 24 hours.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="bg-error/10 border border-error/20 rounded-2xl p-6 mb-8 text-center">
            <p className="text-error text-sm font-medium">
              There was an error submitting your enquiry. Please try again or email us directly.
            </p>
          </div>
        )}

        {/* Contact Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
                placeholder="Enter your email"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
                placeholder="Enter your phone number (optional)"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
                Business Name
              </label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
                placeholder="Enter your business name (optional)"
              />
            </div>
            <div>
              <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
                Service Interest
              </label>
              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
              >
                <option value="digital-marketing">Digital Marketing</option>
                <option value="web-development">Web Development</option>
                <option value="it-solutions">IT Solutions</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
              Budget Range
            </label>
            <select
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
            >
              <option value="under-10k">Under ₹10,000/month</option>
              <option value="10k-20k">₹10,000 - ₹20,000/month</option>
              <option value="20k-30k">₹20,000 - ₹30,000/month</option>
              <option value="30k-50k">₹30,000 - ₹50,000/month</option>
              <option value="above-50k">Above ₹50,000/month</option>
              <option value="not-sure">Not sure yet</option>
            </select>
          </div>

          <div>
            <label className="font-manrope font-medium text-sm text-slateGrey mb-2">
              Project Description
            </label>
            <textarea
              name="message"
              rows={4}
              value={formData.message}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange resize-none transition-colors"
              placeholder="Tell us about your project and goals"
            ></textarea>
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full font-manrope font-medium text-warmWhite bg-foxOrange py-3 rounded-full hover:bg-orange-600 transition-colors disabled:opacity-50"
          >
            {status === "submitting" ? "Submitting..." : "Submit Enquiry"}
          </button>
        </form>

        {/* Contact Details */}
        <div className="mt-16 pt-8 border-t border-slateGrey/20">
          <h3 className="font-manrope font-semibold text-2xl text-midnightNavy mb-6">
            Get in Touch
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="font-manrope font-semibold text-lg text-midnightNavy mb-4">
                Kozhikode, Kerala
              </h4>
              <p className="text-sm text-slateGrey">
                Foxlune Digital Growth & Technology Agency
                <br />
                Kozhikode, Kerala, India
              </p>
            </div>
            <div>
              <h4 className="font-manrope font-semibold text-lg text-midnightNavy mb-4">
                Email
              </h4>
              <a
                href="mailto:info@foxlune.example"
                className="text-sm text-foxOrange hover:text-orange-600 transition-colors"
              >
                info@foxlune.example
              </a>
              <p className="text-xs text-slateGrey/60 mt-2">
                Preferred for initial enquiries
              </p>
            </div>
            <div>
              <h4 className="font-manrope font-semibold text-lg text-midnightNavy mb-4">
                WhatsApp
              </h4>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-foxOrange hover:text-orange-600 transition-colors"
              >
                +91 98765 43210
              </a>
              <p className="text-xs text-slateGrey/60 mt-2">
                Quick response for urgent queries
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}