import "./globals.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import { ReactNode } from "react";
import Link from "next/link";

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
      <body className="font-inter text-midnightNavy">
        <nav className="fixed top-0 left-0 right-0 z-50 bg-midnightNavy/90 backdrop-blur-sm border-b border-slateGrey/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
            <Link
              className="font-manrope font-bold text-2xl text-warmWhite hover:text-foxOrange transition-colors"
              href="/"
            >
              Foxlune
            </Link>
            <div className="flex items-center gap-3 sm:gap-8 text-sm sm:text-base">
              <Link
                href="/services"
                className="font-medium text-slate-200 hover:text-foxOrange transition-colors"
              >
                Services
              </Link>
              <Link
                href="/pricing"
                className="font-medium text-slate-200 hover:text-foxOrange transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/contact"
                className="font-medium text-slate-200 hover:text-foxOrange transition-colors"
              >
                Contact
              </Link>
            </div>
          </div>
        </nav>

        <div className="pt-20 min-h-screen">
          {children}
        </div>

        <footer className="bg-midnightNavy text-warmWhite py-12">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="md:col-span-1">
                <h4 className="font-manrope font-bold text-xl mb-4">Foxlune</h4>
                <p className="text-slate-300 text-sm leading-relaxed">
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
                  <li><Link href="/contact" className="hover:text-foxOrange">Contact us</Link></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-slateGrey/20 pt-8 flex flex-col md:flex-row justify-between align-center gap-4">
              <p className="text-sm">
                © Foxlune Digital Growth & Technology Agency. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
