"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

const preference = "foxlune-analytics";
type Choice = "allow" | "local" | "off";
declare global {
  interface Window {
    dataLayer?: IArguments[];
  }
}
function tag(..._args: unknown[]) {
  (window.dataLayer ??= []).push(arguments);
}

function count(path: string, event: "view" | "quote") {
  void fetch("/api/traffic", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path, event }),
  }).catch(() => {});
}

export function Analytics({ paths, measurement }: { paths: string[]; measurement?: string }) {
  const path = usePathname();
  const [choice, setChoice] = useState<Choice>();
  const [open, setOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const started = useRef(false);
  const lastPath = useRef("");
  const eligible = paths.includes(path);
  useEffect(() => {
    if (!eligible) return;
    if (
      navigator.doNotTrack === "1" ||
      ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true)
    ) {
      setBlocked(true);
      return;
    }
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(preference);
    } catch {}
    setChoice(saved === "off" || saved === "allow" ? saved : "local");
    if (!saved && measurement) setOpen(true);
  }, [eligible, measurement]);
  const enabled = eligible && !blocked && !!choice && choice !== "off";
  const google = enabled && choice === "allow" ? measurement : undefined;
  useEffect(() => {
    if (!enabled) return;
    if (lastPath.current !== path) {
      count(path, "view");
      lastPath.current = path;
    }
    const location = { page_location: window.location.origin + path, page_referrer: "" };
    if (google) {
      if (!started.current) {
        tag("js", new Date());
        tag("config", google, {
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          ...location,
        });
        started.current = true;
      }
      tag("event", "page_view", location);
    }
    function click(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || link.origin !== window.location.origin || link.pathname !== "/contact") return;
      count(path, "quote");
      if (google) tag("event", "quote_click", location);
    }
    function submitted() {
      if (google) tag("event", "generate_lead", location);
    }
    document.addEventListener("click", click, true);
    window.addEventListener("foxlune:enquiry", submitted);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("foxlune:enquiry", submitted);
    };
  }, [path, enabled, google]);
  function save(next: Choice) {
    try {
      localStorage.setItem(preference, next);
    } catch {}
    setChoice(next);
    setOpen(false);
    if (google && next !== "allow") window.location.reload();
  }
  if (!eligible || blocked || !choice) return null;
  return (
    <>
      {google && (
        <Script
          src={"https://www.googletagmanager.com/gtag/js?id=" + google}
          strategy="afterInteractive"
          referrerPolicy="no-referrer"
        />
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Analytics choices
      </button>
      {open && (
        <section className="analytics-choice" aria-label="Analytics choices">
          <h3>Analytics choices</h3>
          <p>
            Foxlune counts page views and quote clicks without visitor IDs.{" "}
            {measurement &&
              "With your permission, Google Analytics also uses cookies to measure visits and enquiry submissions."}
          </p>
          <div>
            {measurement && <button onClick={() => save("allow")}>Allow Google Analytics</button>}
            <button onClick={() => save("local")}>Site counts only</button>
            <button onClick={() => save("off")}>Turn off analytics</button>
          </div>
        </section>
      )}
    </>
  );
}
