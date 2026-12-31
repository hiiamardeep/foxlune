import "./globals.css";
import { Inter } from "next/font/google";
import { ReactNode } from "react";
//
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Foxlune - Digital Growth & Technology Agency",
  description: "Affordable digital marketing and IT services agency based in Kozhikode, Kerala, India. Helping small businesses and startups grow online.",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="fixed top-0 left-0 right-0 z-50 bg-midnightNavy/90 backdrop-blur-sm border-b border-slateGrey/20">
          <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
            <Link
              className="font-manrope font-bold text-2xl text-warmWhite hover:text-foxOrange transition-colors"
              href="/"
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
                className="w-6 h-6"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </nav>

        <main className="mt-20 min-h-screen">
          {children}
        </main>

        <footer className="bg-midnightNavy color-warmWhite py-12">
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
                  <li>WhatsApp: +91 98765 43210</li>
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
      </body>
    </html>
  );
}