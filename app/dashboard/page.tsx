"use client";

import type { Enquiry } from "@prisma/client";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function DashboardPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Fetch enquiries from API
    fetch("/api/enquiry")
      .then((res) => {
        if (res.status === 401) window.location.replace("/login");
        if (!res.ok) throw new Error("Enquiries unavailable");
        return res.json();
      })
      .then((data) => {
        setEnquiries(data.enquiries || []);
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load enquiries. Please reload.");
        setLoading(false);
      });
  }, []);

  async function updateStatus(id: string, status: string) {
    setError("");
    try {
      const res = await fetch("/api/enquiry/" + id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) window.location.replace("/login");
      if (!res.ok) throw new Error("Update failed");
      setEnquiries((current) => current.map((row) => row.id === id ? { ...row, status } : row));
    } catch {
      setError("Could not update the enquiry status. Please retry.");
    }
  }

  async function logout() {
    await fetch("/api/session", { method: "DELETE" });
    window.location.replace("/login");
  }

  const filteredEnquiries = enquiries.filter((enquiry: Enquiry) => {
    // Filter by status
    if (filterStatus !== "all" && enquiry.status !== filterStatus) {
      return false;
    }
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        enquiry.name.toLowerCase().includes(query) ||
        enquiry.email.toLowerCase().includes(query) ||
        enquiry.businessName?.toLowerCase().includes(query) ||
        enquiry.serviceRequested?.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const statusCounts = {
    New: 0,
    Contacted: 0,
    Interested: 0,
    "Proposal Sent": 0,
    Negotiation: 0,
    Won: 0,
    Lost: 0,
  };

  enquiries.forEach((enquiry: Enquiry) => {
    if (Object.hasOwn(statusCounts, enquiry.status)) {
      statusCounts[enquiry.status]++;
    }
  });

  return (
    <div className="min-h-screen bg-softBackground">
      <div className="px-6 py-10">
        <div className="mb-6 flex justify-end gap-6">
          <a href="/api/enquiry/export-csv" download>Export CSV</a>
          <button onClick={logout}>Sign out</button>
        </div>
        {error && <p role="alert" className="text-error mb-6">{error}</p>}
        {loading && <p role="status">Loading enquiries…</p>}
        {/* Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 border border-slateGrey/20">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="font-inter text-sm text-slateGrey">Total Enquiries</p>
                <p className="font-manrope font-bold text-3xl text-midnightNavy">{enquiries.length}</p>
              </div>
              <div className="bg-foxOrange/10 rounded-lg p-3">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-fox-orange)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                  <polyline points="12 18 12 16 8 14" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slateGrey/20">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="font-inter text-sm text-slateGrey">New</p>
                <p className="font-manrope font-bold text-3xl text-foxOrange">{statusCounts.New}</p>
              </div>
              <div className="bg-foxOrange/10 rounded-lg p-3">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-fox-orange)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                  <polyline points="12 18 12 16 8 14" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slateGrey/20">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="font-inter text-sm text-slateGrey">Converted</p>
                <p className="font-manrope font-bold text-3xl text-success">{statusCounts.Won}</p>
              </div>
              <div className="bg-success/10 rounded-lg p-3">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-success)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-6 border border-slateGrey/20">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="font-inter text-sm text-slateGrey">Pipeline</p>
                <p className="font-manrope font-bold text-3xl text-foxOrange">
                  {enquiries.length - statusCounts.New - statusCounts.Won - statusCounts.Lost}
                </p>
              </div>
              <div className="bg-foxOrange/10 rounded-lg p-3">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-fox-orange)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                  <polyline points="12 18 12 16 8 14" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Enquiries Table */}
        <div className="bg-white rounded-2xl p-6 border border-slateGrey/20 mb-12">
          <h3 className="font-manrope font-semibold text-2xl text-midnightNavy mb-6">
            Enquiry Pipeline
          </h3>
          
          {/* Filter */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
              >
                <option value="all">All Statuses</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Interested">Interested</option>
                <option value="Proposal Sent">Proposal Sent</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>
            </div>
            <div>
              <input
                type="text"
                placeholder="Search enquiries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slateGrey/20 placeholder-slateGrey/40 focus:outline-none focus:border-foxOrange transition-colors"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
              <thead>
                <tr className="border-b border-slateGrey/20">
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">#</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Name</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Email</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Service</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Budget</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Status</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Date</th>
                  <th className="font-manrope font-semibold text-sm text-slateGrey py-4 px-6">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnquiries.map((enquiry: Enquiry, index: number) => {
                  const statusColors: any = {
                    New: "bg-foxOrange/10 text-foxOrange",
                    Contacted: "bg-orange-100 text-orange-800",
                    Interested: "bg-amber-100 text-amber-800",
                    "Proposal Sent": "bg-blue-100 text-blue-800",
                    Negotiation: "bg-purple-100 text-purple-800",
                    Won: "bg-success/10 text-success",
                    Lost: "bg-error/10 text-error",
                  };

                  const statusBg = statusColors[enquiry.status] || "bg-slateGrey/10 text-slateGrey";

                  return (
                    <tr key={enquiry.id} className="border-b border-slateGrey/20 hover:bg-foxOrange/5">
                      <td className="font-manrope font-medium text-sm text-midnightNavy py-4 px-6">
                        {index + 1}
                      </td>
                      <td className="font-manrope font-medium text-sm text-midnightNavy py-4 px-6">
                        <details className="max-w-xs whitespace-normal">
                          <summary className="cursor-pointer">{enquiry.name}</summary>
                          <p className="break-words">{enquiry.businessName} {enquiry.phone}</p>
                          <p className="break-words whitespace-pre-line">{enquiry.message}</p>
                        </details>
                      </td>
                      <td className="font-manrope font-small text-sm text-slateGrey py-4 px-6">
                        {enquiry.email}
                      </td>
                      <td className="font-manrope font-small text-sm text-slateGrey py-4 px-6">
                        {enquiry.serviceRequested || "Not specified"}
                      </td>
                      <td className="font-manrope font-small text-sm text-slateGrey py-4 px-6">
                        {enquiry.budget || "Not specified"}
                      </td>
                      <td>
                        <span
                          className={`font-manrope font-small text-sm px-2 py-1 rounded ${statusBg}`}
                        >
                          {enquiry.status}
                        </span>
                      </td>
                      <td className="font-manrope font-small text-xs text-slateGrey/60 py-4 px-6">
                        {enquiry.createdAt ? new Date(enquiry.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="py-4 px-6">
                        <select
                          aria-label={`Status for ${enquiry.name}`}
                          value={enquiry.status}
                          onChange={(event) => updateStatus(enquiry.id, event.target.value)}
                        >
                          {Object.keys(statusCounts).map((status) => <option key={status}>{status}</option>)}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <Link
            href="/contact"
            className="font-manrope font-medium text-warmWhite bg-foxOrange px-6 py-3 rounded-full hover:bg-orange-600 transition-colors"
          >
            Submit New Enquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
