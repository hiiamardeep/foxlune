"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Brand } from "./brand";

const links = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/portfolio", "Work"],
  ["/pricing", "Pricing"],
  ["/blog", "Blog"],
  ["/about", "About"],
];

export function Header({ categories }: { categories: { name: string; slug: string }[] }) {
  const path = usePathname();
  const [mobile, setMobile] = useState(false);
  const [submenu, setSubmenu] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const services = useRef<HTMLButtonElement>(null);

  function close() {
    setMobile(false);
    setSubmenu(false);
  }

  useEffect(close, [path]);
  useEffect(() => {
    if (mobile) header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
  }, [mobile]);

  useEffect(() => {
    if (!mobile && !submenu) return;
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (submenu) {
        setSubmenu(false);
        services.current?.focus();
      } else {
        close();
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [mobile, submenu]);

  return (
    <header
      className="site-head"
      ref={header}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) close();
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav id="primary-nav" className={mobile ? "nav expanded" : "nav"} aria-label="Main">
          {links.map(([href, title]) => (
            <div
              className={path === href || path.startsWith(href + "/") ? "nav-item current" : "nav-item"}
              key={href}
            >
              <Link href={href} aria-current={path === href ? "page" : undefined}>
                {title}
              </Link>
              {href === "/services" && (
                <>
                  <button
                    ref={services}
                    onClick={() => setSubmenu(!submenu)}
                    aria-label="Service pages"
                    aria-expanded={submenu}
                    aria-controls="service-links"
                  >
                    <ChevronDown size={15} />
                  </button>
                  <div id="service-links" hidden={!submenu} className="submenu">
                    {categories.map(({ name, slug }) => (
                      <Link href={"/services/" + slug} key={slug}>
                        {name}
                        <ArrowUpRight size={16} />
                      </Link>
                    ))}
                    <Link href="/services">
                      All services <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </>
              )}
            </div>
          ))}
          <Link className="mobile-only" href="/industries">
            Industries
          </Link>
          <Link className="mobile-only" href="/contact">
            Contact
          </Link>
        </nav>
        <Link href="/contact" className="pill solid nav-quote">
          Get a free quote <ArrowUpRight />
        </Link>
        <button
          ref={toggle}
          className="mobile-only hamburger"
          aria-controls="primary-nav"
          aria-expanded={mobile}
          aria-label={mobile ? "Close menu" : "Open menu"}
          onClick={() => {
            setMobile(!mobile);
            setSubmenu(false);
          }}
        >
          {mobile ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
