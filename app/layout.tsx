import "./globals.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Brand } from "./ui/brand";
import { Header } from "./ui/header";
import { services } from "./lib/studio";

export const metadata = {
  title: { default: "Foxlune — Digital agency in Kozhikode, Kerala", template: "%s | Foxlune" },
  description:
    "Digital marketing, web development and IT solutions for small businesses and startups. Based in Kozhikode, Kerala, India.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="font-inter text-midnightNavy">
        <a href="#content" className="skip">
          Skip to content
        </a>
        <Header categories={services.map(({ name, slug }) => ({ name, slug }))} />
        <div id="content">{children}</div>
        <footer className="site-foot">
          <div className="wrap">
            <div className="foot-nav">
              <div>
                <Brand />
                <p>Digital marketing, web development and IT solutions for growing businesses.</p>
                <span className="location">
                  <MapPin size={16} /> Kozhikode, Kerala, India
                </span>
              </div>
              <div>
                <h3>Services</h3>
                {services.map((s) => (
                  <Link href={"/services/" + s.slug} key={s.slug}>
                    {s.name}
                  </Link>
                ))}
              </div>
              <div>
                <h3>Studio</h3>
                <Link href="/about">About us</Link>
                <Link href="/industries">Industries</Link>
                <Link href="/portfolio">Our work</Link>
              </div>
              <div>
                <h3>Get started</h3>
                <Link href="/pricing">Pricing</Link>
                <Link href="/contact">
                  Get a free quote <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            <div className="foot-base">
              <span>© {new Date().getFullYear()} Foxlune</span>
              <Link href="/login">Admin sign in</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
