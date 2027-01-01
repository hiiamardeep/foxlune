"use client";
import { useEffect, useState, useRef, useCallback, type FormEvent } from "react";
import { ArrowRight, LockKeyhole, LogOut, RefreshCw, FileText, Check } from "lucide-react";
import { Brand } from "../ui/brand";
import { DocumentView } from "../ui/bill";
import { type Bill, type PortalData, billNumber, state } from "../lib/billing";
import { projects, stamp } from "../lib/crm";

async function api(path: string, method = "GET", body?: object) {
  const response = await fetch("/api/portal" + path, {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (response.status === 401 && method === "GET") return undefined;
  if (!response.ok || !result) throw new Error(result?.error || "Unable to connect. Please try again.");
  return result;
}

export function Portal() {
  const [data, setData] = useState<PortalData>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [key, setKey] = useState("");
  const [message, setMessage] = useState("");
  const ticket = useRef(0);
  const load = useCallback(async (token?: string) => {
    const id = ++ticket.current;
    setBusy(true);
    setError("");
    try {
      if (token !== undefined) {
        setData(undefined);
        setMessage("");
        await api("/session", "POST", { token });
      }
      const result = await api("");
      if (ticket.current === id) {
        setData(result);
        setKey("");
      }
    } catch (e) {
      if (ticket.current === id) {
        setData(undefined);
        setError((e as Error).message);
      }
    } finally {
      if (ticket.current === id) setBusy(false);
    }
  }, []);
  useEffect(() => {
    function open() {
      const hash = window.location.hash;
      if (hash) history.replaceState(null, "", "/portal");
      void load(hash ? hash.slice(1) : undefined);
    }
    open();
    window.addEventListener("hashchange", open);
    function restored(e: PageTransitionEvent) {
      if (e.persisted) open();
    }
    window.addEventListener("pageshow", restored);
    return () => {
      window.removeEventListener("hashchange", open);
      window.removeEventListener("pageshow", restored);
    };
  }, [load]);
  useEffect(() => {
    if (!data || busy) return;
    function refresh() {
      if (!document.hidden) void load();
    }
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, 60000);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [data, busy, load]);
  async function leave() {
    ticket.current++;
    setBusy(true);
    try {
      await api("/session", "DELETE");
      setData(undefined);
      setMessage("");
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function respond(bill: Bill, decision: "Accepted" | "Declined") {
    if (
      !window.confirm(
        (decision === "Accepted" ? "Accept " : "Decline ") +
          billNumber(bill) +
          "? Your response will be recorded and cannot be changed here.",
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      await api("", "POST", { decision, id: bill.id, version: bill.version });
      await load();
      setMessage(billNumber(bill) + " · " + decision);
    } catch (e) {
      await load();
      setError((e as Error).message);
    }
  }
  function enter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void load(key.trim().split("#").at(-1));
  }
  const project = data?.project;
  return (
    <main className="workspace client-space">
      <header>
        <div>
          <Brand />
          {data ? (
            <button disabled={busy} onClick={leave}>
              <LogOut /> Sign out
            </button>
          ) : (
            <span>
              <LockKeyhole /> Client portal
            </span>
          )}
        </div>
      </header>
      {!data ? (
        <div className="portal-entry">
          <form className="block" onSubmit={enter}>
            <span>
              <LockKeyhole />
            </span>
            <h1>Client portal</h1>
            <p>
              Use the private link from Foxlune to see your project, review quotations and download invoices.
            </p>
            {error && (
              <p role="alert" className="crm-error">
                {error}
              </p>
            )}
            <label>
              Portal link or access code
              <input
                value={key}
                onChange={(e) => setKey(e.target.value)}
                autoComplete="off"
                type="password"
                required
                placeholder="Paste your private link"
              />
            </label>
            <button className="crm-btn primary" disabled={busy}>
              {busy ? "Opening…" : "Open portal"}
              <ArrowRight />
            </button>
            <small>Need access? Ask your Foxlune contact for a new link.</small>
          </form>
        </div>
      ) : (
        <div className="portal-body">
          <div className="bill-line">
            <div>
              <small>CLIENT PORTAL</small>
              <h1>{data.businessName || data.name}</h1>
            </div>
            <button
              className="crm-btn"
              disabled={busy}
              onClick={() => {
                setMessage("");
                void load();
              }}
            >
              <RefreshCw /> Refresh
            </button>
          </div>
          {project && (
            <section className="project-progress">
              <small>YOUR PROJECT</small>
              <h2>{project.name}</h2>
              <p>
                {project.stage}
                {project.target && " · Target " + stamp(project.target)}
              </p>
              {project.stage !== "On hold" && (
                <ol>
                  {projects
                    .filter((step) => step !== "On hold")
                    .map((step, i) => (
                      <li
                        key={step}
                        aria-current={project.stage === step ? "step" : undefined}
                        className={i <= projects.indexOf(project.stage) ? "done" : ""}
                      >
                        <span>{i < projects.indexOf(project.stage) ? <Check /> : i + 1}</span>
                        {step}
                      </li>
                    ))}
                </ol>
              )}
            </section>
          )}
          {message && (
            <p role="status" className="crm-notice">
              {message}
            </p>
          )}
          {error && (
            <p role="alert" className="crm-error">
              {error}
            </p>
          )}
          <h2>
            <FileText /> Quotes and invoices
          </h2>
          {!data.documents.length && <p>No documents have been published yet.</p>}
          <div className="client-docs">
            {data.documents.map((bill) => (
              <article key={bill.id}>
                <DocumentView bill={bill} />
                {bill.kind === "Quote" && state(bill) === "Issued" && (
                  <div className="bill-actions">
                    <button
                      className="crm-btn primary"
                      disabled={busy}
                      onClick={() => respond(bill, "Accepted")}
                    >
                      Accept quote
                    </button>
                    <button className="crm-btn" disabled={busy} onClick={() => respond(bill, "Declined")}>
                      Decline
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
