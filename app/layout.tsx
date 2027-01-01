import { Analytics } from "./ui/analytics";
import { pagesFor } from "./lib/seo";
import { origin } from "./lib/origin";
import "./globals.css";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { Brand } from "./ui/brand";
import { Header } from "./ui/header";
import { SocialLinks } from "./ui/social-links";
import { getSite } from "./lib/public-site";

export const metadata = {
  metadataBase: new URL(origin),
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION?.trim() || undefined },
  title: { default: "Foxlune — Digital agency in Kozhikode, Kerala", template: "%s | Foxlune" },
  description:
    "Digital marketing, websites, Flutter apps and IT solutions for small businesses and startups. Based in Kozhikode, Kerala, India.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  const pages = pagesFor(site);
  const { services } = site;
  const ga = process.env.GA_MEASUREMENT_ID?.trim();
  return (
    <html lang="en-IN">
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
                <p>Digital marketing, websites, Flutter apps and IT solutions for growing businesses.</p>
                <span className="location">
                  <MapPin size={16} /> Kozhikode, Kerala, India
                </span>
                <SocialLinks profiles={site.social} compact />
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
                <Link href="/blog">Blog</Link>
              </div>
              <div>
                <h3>Get started</h3>
                <Link href="/pricing">Pricing</Link>
                <a href="/portal">Client portal</a>
                <Link href="/contact">
                  Get a free quote <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            <div className="foot-base">
              <span>© {new Date().getFullYear()} Foxlune</span>
              <Analytics
                paths={pages.map((page) => page.path)}
                measurement={ga && /^G-[A-Z0-9]+$/.test(ga) ? ga : undefined}
              />
              <a href="/login">Admin sign in</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
