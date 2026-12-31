"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function DashboardPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Fetch enquiries from API
    fetch("/api/enquiry")
      .then((res) => res.json())
      .then((data) => {
        setEnquiries(data.enquiries || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch enquiries:", err);
        setLoading(false);
      });
  }, [filterStatus, searchQuery]);

  const filteredEnquiries = enquiries.filter((enquiry: any) => {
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
        enquiry.businessName.toLowerCase().includes(query) ||
        enquiry.serviceRequested.toLowerCase().includes(query)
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

  enquiries.forEach((enquiry: any) => {
    if (statusCounts[enquiry.status]) {
      statusCounts[enquiry.status]++;
    }
  });

  return (
    <div className="min-h-screen bg-softBackground">
      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-midnightNavy/90 backdrop-blur-sm border-b border-slateGrey/20">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link
            href="/"
            className="font-manrope font-bold text-2xl text-warmWhite hover:text-foxOrange transition-colors"
          >
            Foxlune
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <Link
              href="#services"
              className="font-medium text-slateGrey hover:text-foxOrange transition-colors"
            >
              Services
            </Link>
            <Link
              href="#pricing"
              className="font-medium text-slateGrey hover:text-foxOrange transition-colors"
            >
              Pricing
            </Link>
            <Link
              href="#contact"
              className="font-medium text-slateGrey hover:text-foxOrange transition-colors"
            >
              Contact
            </Link>
          </div>
          <button
            className="md:hidden text-warmWhite"
            aria-label="Open menu"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="pt-24 px-6">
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
                <p className="font-inter text-sm text-slategrey">New</p>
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
                {filteredEnquiries.map((enquiry: any, index: number) => {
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
                        {enquiry.name}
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
                        <div className="flex gap-2">
                          <button
                            className="font-manrope font-small text-foxOrange hover:text-orange-600 transition-colors"
                          >
                            Update
                          </button>
                          <button
                            className="font-manrope font-small text-error hover:text-red-600 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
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

      {/* Footer */}
      <footer className="bg-midnightNavy border-t border-slateGrey/20 mt-auto">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-2 md:col-span-1">
              <h4 className="font-manrope font-bold text-xl mb-4">Foxlune</h4>
              <p className="text-slateGrey text-sm leading-relaxed">
                Digital Thinking. Business Growing. Premium digital marketing and IT solutions for
                small businesses and startups in Kozhikode, Kerala and beyond.
              </p>
            </div>
            <div>
              <h5 className="font-manrope font-semibold text-sm mb-4">Services</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="/services"
                    className="hover:text-foxOrange transition-colors"
                  >
                    Digital Marketing
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services"
                    className="hover:text-foxOrange transition-colors"
                  >
                    Web Development
                  </Link>
                </li>
                <li>
                  <Link
                    href="/services"
                    className="hover:text-foxOrange transition-colors"
                  >
                    IT Solutions
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-manrope font-semibold text-sm mb-4">Company</h5>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/about" className="hover:text-foxOrange transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/industries" className="hover:text-foxOrange transition-colors">
                    Industries
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio" className="hover:text-foxOrange transition-colors">
                    Portfolio
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-manrope font-semibold text-sm mb-4">Contact</h5>
              <ul className="space-y-2 text-sm">
                <li>Kozhikode, Kerala, India</li>
                <li>Email: info@foxlune.example</li>
                <li>
                  <a
                    href="https://wa.me/919876543210"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foxOrange transition-colors"
                  >
                    WhatsApp: +91 98765 43210
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slateGrey/20 pt-8 flex flex-col md:flex-row justify-between align-center gap-4">
            <p className="text-sm">
              2024 Foxlune Digital Growth & Technology Agency. All rights reserved.
            </p>
            <div className="flex gap-3">
              <Link
                href="mailto:info@foxlune.example"
                className="text-sm hover:text-foxOrange transition-colors"
              >
                info@foxlune.example
              </Link>
              <Link
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm hover:text-foxOrange transition-colors"
              >
                WhatsApp
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}