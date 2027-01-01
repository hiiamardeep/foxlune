"use client";

import { Dropdown } from "../ui/dropdown";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";

type Props = {
  categories: { name: string; slug: string; options: string[] }[];
  initial?: string;
  interest?: string;
};

export default function QuoteForm({ categories, initial, interest }: Props) {
  const [service, setService] = useState(initial || "");
  const [detail, setDetail] = useState(interest || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const confirmation = useRef<HTMLDivElement>(null);
  const active = categories.find((s) => s.slug === service);

  useEffect(() => {
    if (!receipt) return;
    confirmation.current?.focus({ preventScroll: true });
    confirmation.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [receipt]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (!String(values.name).trim() || !String(values.message).trim()) {
      setError("Please add your name and a brief description.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, serviceRequested: detail ? service + " / " + detail : service }),
      });
      if (response.status === 409) {
        setError("We already received this enquiry. You don’t need to send it again.");
        return;
      }
      if (response.status === 400) {
        setError("Check your name, email address and project description.");
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!data.reference) throw new Error();
      setReceipt(data.reference);
      window.dispatchEvent(new Event("foxlune:enquiry"));
    } catch {
      setError("We couldn’t confirm your request. Your details are still here. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (receipt)
    return (
      <div className="quote-box receipt" role="status" ref={confirmation} tabIndex={-1}>
        <CircleCheck size={52} />
        <h2>
          Brief <em>received.</em>
        </h2>
        <p>Thanks for getting in touch. We’ll follow up using the details you provided.</p>
        <small>Your reference</small>
        <code>{receipt}</code>
        <button
          className="pill outline-btn"
          onClick={() => {
            setReceipt("");
            setService("");
            setDetail("");
          }}
        >
          Send another enquiry
        </button>
      </div>
    );

  return (
    <form className="quote-box" onSubmit={submit} aria-busy={busy}>
      <div className="pair">
        <label>
          Full name
          <input name="name" autoComplete="name" maxLength={191} required placeholder="Your name" />
        </label>
        <label>
          Email address
          <input
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
            required
            placeholder="you@company.com"
          />
        </label>
      </div>
      <div className="pair">
        <label>
          Phone <small>(optional)</small>
          <input type="tel" name="phone" autoComplete="tel" maxLength={20} placeholder="+91" />
        </label>
        <label>
          Business <small>(optional)</small>
          <input
            name="businessName"
            autoComplete="organization"
            maxLength={191}
            placeholder="Business name"
          />
        </label>
      </div>
      <div className="pair">
        <Dropdown
          label="Service"
          required
          value={service}
          placeholder="Choose a service"
          onChange={(next) => {
            setService(next);
            setDetail("");
          }}
          options={[
            ...categories.map((s) => ({ value: s.slug, label: s.name })),
            { value: "multiple", label: "More than one service" },
            { value: "unsure", label: "Help me choose" },
          ]}
        />
        <Dropdown
          label="Budget"
          name="budget"
          options={[
            "Not sure yet",
            "Under ₹10,000",
            "₹10,000 – ₹20,000",
            "₹20,000 – ₹30,000",
            "₹30,000 – ₹50,000",
            "Above ₹50,000",
          ]}
        />
      </div>
      {active && (
        <Dropdown
          label="Specific interest"
          optional
          value={detail}
          onChange={setDetail}
          options={[{ value: "", label: "General enquiry" }, ...active.options]}
        />
      )}
      <label>
        Project brief
        <textarea
          name="message"
          required
          maxLength={5000}
          rows={4}
          placeholder="What do you need, and when would you like to launch?"
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="pill solid" disabled={busy} type="submit">
        {busy ? "Sending…" : "Request a free quote"}
        <ArrowUpRight />
      </button>
    </form>
  );
}
