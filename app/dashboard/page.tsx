"use client";

import { Dropdown } from "../ui/dropdown";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  Bell,
  KeyRound,
  Columns3,
  FolderKanban,
  CalendarDays,
  Globe,
  Sun,
  Moon,
  ReceiptText,
  Settings2,
  RefreshCw,
  CalendarClock,
  LogOut,
  ArrowUpRight,
  ArrowDownToLine,
  Plus,
  ChevronRight,
  ChartNoAxesCombined,
  Search,
  Inbox,
  UsersRound,
  PanelLeft,
  X,
  SlidersHorizontal,
  ArrowDownWideNarrow,
} from "lucide-react";
import { Content } from "./content";
import { Board } from "./board";
import { Calendar } from "./calendar";
import { Documents, Financials, Finder } from "./insights";
import { Billing } from "./billing";
import { PortalRequests } from "./portal-requests";
import { Brand } from "../ui/brand";
import {
  type AccessRequest,
  type Lead,
  stages,
  projects,
  closed,
  serviceName,
  ist,
  stamp,
  due,
  money,
} from "../lib/crm";
import { request } from "./client";
import { Stats, Settings, Reports } from "./overview";
import { LeadDetails, NewLead, Drawer } from "./lead";

const sections = [
  { label: "Enquiries", icon: Inbox },
  { label: "Pipeline", icon: Columns3 },
  { label: "Follow-ups", icon: CalendarClock },
  { label: "Clients", icon: UsersRound },
  { label: "Projects", icon: FolderKanban },
  { label: "Calendar", icon: CalendarDays },
  { label: "Billing", icon: ReceiptText },
  { label: "Portal requests", icon: KeyRound },
  { label: "Reports", icon: ChartNoAxesCombined },
  { label: "Website", icon: Globe },
  { label: "Settings", icon: Settings2 },
] as const;
type Page = (typeof sections)[number]["label"];
type Panel = { show: "lead"; id: string } | { show: "new" | "alerts" | "search" } | null;
const dueSort = (a: Lead, b: Lead) =>
  a.followUpAt && b.followUpAt
    ? a.followUpAt.localeCompare(b.followUpAt)
    : Number(Boolean(b.followUpAt)) - Number(Boolean(a.followUpAt));
const pageSize = 12;

export default function Dashboard() {
  const [dark, setDark] = useState(false);
  const [documentId, setDocumentId] = useState("");
  const [billingVisit, setBillingVisit] = useState(0);
  useEffect(() => {
    try {
      setDark(localStorage.getItem("foxlune-theme") === "dark");
    } catch {}
    const shortcut = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        setNav(false);
        setPanel({ show: "search" });
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  function toggleTheme() {
    setDark(!dark);
    try {
      localStorage.setItem("foxlune-theme", dark ? "light" : "dark");
    } catch {}
  }
  function invoice(id: string) {
    setPanel(null);
    navigate("Billing");
    setDocumentId(id);
  }
  const [billingLead, setBillingLead] = useState("");
  const [page, setPage] = useState<Page>("Enquiries");
  const [panel, setPanel] = useState<Panel>(null);
  const [nav, setNav] = useState(false);
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Newest");
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(0);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [email, setEmail] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ping, setPing] = useState("");
  const last = useRef<Set<string> | null>(null);
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const ticket = ++sequence.current;
    setBusy(true);
    try {
      const data = await request<{
        enquiries: Lead[];
        portalRequests: AccessRequest[];
        emailEnabled: boolean;
      }>("/api/enquiry");
      if (ticket !== sequence.current) return;
      const count = data.enquiries.filter(
        (l) => last.current && !last.current.has(l.id) && l.status === "New",
      ).length;
      if (count) setPing(count === 1 ? "1 new enquiry" : count + " new enquiries");
      last.current = new Set(data.enquiries.map((l) => l.id));
      setNow(Date.now());
      setLeads(data.enquiries);
      setRequests(data.portalRequests);
      setEmail(data.emailEnabled);
      setError("");
      setLoaded(true);
    } catch {
      if (ticket === sequence.current)
        setError("Couldn’t refresh enquiries. Check your connection and retry.");
    } finally {
      if (ticket === sequence.current) setBusy(false);
    }
  }, []);
  useEffect(() => {
    void refresh();
    const tick = () => {
      if (!document.hidden) void refresh();
    };
    const timer = window.setInterval(tick, 60000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [refresh]);

  function navigate(next: Page) {
    window.scrollTo({ top: 0, behavior: "instant" });
    setNav(false);
    setPage(next);
    if (next === "Billing") setBillingVisit((n) => n + 1);
    setBillingLead("");
    setDocumentId("");
    setSearch("");
    setStatus("All");
    setOffset(0);
    setSort(next === "Follow-ups" ? "Next due" : "Newest");
  }
  function saved(lead: Lead) {
    sequence.current++;
    setBusy(false);
    last.current?.add(lead.id);
    if (panel?.show === "new") {
      navigate("Enquiries");
      setPing("New lead added");
    }
    setLeads((rows) => [lead, ...rows.filter((l) => l.id !== lead.id)]);
    setNow(Date.now());
  }
  async function signOut() {
    try {
      await request("/api/session", "DELETE");
      window.location.replace("/login");
    } catch {
      setError("Sign out failed. Please retry.");
    }
  }
  const scheduled = leads.filter((l) => !closed(l.status) && l.followUpAt).sort(dueSort);
  const clients = leads.filter((l) => l.status === "Won");
  const urgent = scheduled.filter((l) => due(l, now));
  const alerts = [...urgent, ...leads.filter((l) => l.status === "New" && !due(l, now))];
  const pending = alerts.length + requests.length;
  const follow = page === "Follow-ups";
  const client = page === "Clients";
  const rows = client ? clients : follow ? scheduled : leads;
  const query = search.trim().toLowerCase();
  const filtered = rows
    .filter((l) => {
      const stage = client ? l.projectStage || projects[0] : l.status;
      if (
        status !== "All" &&
        !(follow ? (status === "Due now" ? due(l, now) : !due(l, now)) : stage === status)
      )
        return false;
      return (
        !query ||
        [
          l.name,
          l.email,
          l.phone,
          l.reference,
          l.businessName,
          l.projectName,
          l.serviceRequested,
          serviceName(l.serviceRequested),
          l.message,
          l.source,
        ].some((v) => v?.toLowerCase().includes(query))
      );
    })
    .sort((a, b) =>
      sort === "Next due"
        ? dueSort(a, b)
        : sort === "Highest value"
          ? (b.dealValue ?? -1) - (a.dealValue ?? -1)
          : sort === "Name"
            ? a.name.localeCompare(b.name)
            : b.createdAt.localeCompare(a.createdAt),
    );
  const start = Math.min(offset, Math.max(0, Math.floor((filtered.length - 1) / pageSize) * pageSize));
  const open = (id: string) => setPanel({ show: "lead", id });
  const close = () => setPanel(null);
  return (
    <div
      className="workspace desk"
      data-theme={dark ? "dark" : "light"}
      onKeyDown={(e) => {
        if (e.key === "Escape") setNav(false);
      }}
    >
      {nav && <button className="shade" aria-label="Close sidebar" onClick={() => setNav(false)} />}
      <aside className={nav ? "show" : ""} id="workspace-nav">
        <div className="brand-line">
          <Brand />
          <button className="square toggle" aria-label="Close navigation" onClick={() => setNav(false)}>
            <X />
          </button>
        </div>
        <small>Workspace</small>
        <nav aria-label="Workspace">
          {sections.map(({ label, icon: Icon }) => (
            <button
              key={label}
              aria-current={label === page ? "page" : undefined}
              onClick={() => navigate(label)}
            >
              <Icon />
              {label}
              {label === "Follow-ups" && urgent.length > 0 && <span>{urgent.length}</span>}
              {label === "Portal requests" && requests.length > 0 && <span>{requests.length}</span>}
            </button>
          ))}
        </nav>
        <div className="side-end">
          <a href="/" target="_blank" rel="noreferrer">
            <ArrowUpRight /> View website
          </a>
          <button onClick={signOut}>
            <LogOut /> Sign out
          </button>
        </div>
      </aside>
      <main className="workspace-main">
        <header className="toolbar">
          <button
            className="toggle square"
            aria-label="Open navigation"
            aria-expanded={nav}
            aria-controls="workspace-nav"
            onClick={() => setNav(true)}
          >
            <PanelLeft />
          </button>
          <span className="crumb">
            Workspace <ChevronRight />
          </span>
          <b>{page}</b>
          <div className="toolbar-end">
            <button
              className="square global-search"
              aria-label="Search workspace"
              title="Search workspace (Ctrl or ⌘ K)"
              onClick={() => setPanel({ show: "search" })}
            >
              <Search />
              <span>Search</span>
              <kbd>Ctrl / ⌘ K</kbd>
            </button>
            <button
              className="square"
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              onClick={toggleTheme}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button className="square" disabled={busy} aria-label="Refresh enquiries" onClick={refresh}>
              <RefreshCw />
            </button>
            <button
              className="square"
              aria-label={"Notifications, " + pending + " pending"}
              onClick={() => {
                setPanel({ show: "alerts" });
                setPing("");
              }}
            >
              <Bell />
              {!!pending && <i />}
            </button>
            <button aria-label="Account settings" className="avatar" onClick={() => navigate("Settings")}>
              A
            </button>
          </div>
        </header>
        <div className="workspace-body">
          <div className="page-head">
            <div>
              <h1>{page}</h1>
              <p>
                {page === "Website"
                  ? "Manage public pages, pricing and search results."
                  : page === "Calendar"
                    ? "Plan meetings and track due dates in India Standard Time."
                    : page === "Pipeline"
                      ? "Drag a lead to a stage or choose a stage on its card. Closing a deal clears its follow-up."
                      : page === "Projects"
                        ? "Manage delivery for won deals. Move a card or open it to edit its deadline and cost."
                        : page === "Enquiries"
                          ? "Manage leads from first contact to signed work."
                          : follow
                            ? "Review scheduled calls and replies in India Standard Time."
                            : client
                              ? "Track won deals and project delivery."
                              : page === "Billing"
                                ? "Prepare quotes, track invoices and manage client access."
                                : page === "Reports"
                                  ? "Track collections, delivery costs and sales performance."
                                  : page === "Portal requests"
                                    ? "Review client requests and create private access links."
                                    : "Manage workspace alerts and account access."}
              </p>
            </div>
            {(page === "Enquiries" || page === "Pipeline") && (
              <div className="page-actions">
                <a className="crm-btn" href="/api/enquiry/export-csv" download>
                  <ArrowDownToLine />
                  Export CSV
                </a>
                <button className="crm-btn primary" onClick={() => setPanel({ show: "new" })}>
                  <Plus /> Add lead
                </button>
              </div>
            )}
          </div>
          {error && (
            <p className="crm-error" role="alert">
              {error} <button onClick={refresh}>Retry</button>
            </p>
          )}
          {ping && (
            <div className="ping" role="status">
              <button
                onClick={() => {
                  navigate("Enquiries");
                  setPing("");
                }}
              >
                {ping} · View inbox
              </button>
              <button aria-label="Dismiss" onClick={() => setPing("")}>
                <X />
              </button>
            </div>
          )}
          {!loaded ? (
            !error && <p role="status">Loading workspace…</p>
          ) : page === "Website" ? (
            <Content />
          ) : page === "Portal requests" ? (
            <PortalRequests
              requests={requests}
              leads={leads}
              reviewed={(id) => {
                setRequests((rows) => rows.filter((r) => r.id !== id));
                void refresh();
              }}
            />
          ) : page === "Pipeline" || page === "Projects" ? (
            <Board
              key={page}
              leads={page === "Projects" ? clients : leads}
              delivery={page === "Projects"}
              saved={saved}
              open={open}
            />
          ) : page === "Calendar" ? (
            <Documents now={now}>
              {(documents) => (
                <Calendar leads={leads} documents={documents} now={now} open={open} invoice={invoice} />
              )}
            </Documents>
          ) : page === "Billing" ? (
            <Billing
              key={billingVisit}
              documentId={documentId}
              leads={leads}
              initial={billingLead}
              now={now}
            />
          ) : page === "Reports" ? (
            <>
              <Documents now={now}>
                {(documents) => (
                  <Financials leads={leads} documents={documents} now={now} open={open} invoice={invoice} />
                )}
              </Documents>
              <Reports leads={leads} now={now} />
            </>
          ) : page === "Settings" ? (
            <Settings email={email} leads={leads} />
          ) : (
            <>
              {page === "Enquiries" && <Stats leads={leads} now={now} />}
              <section className="inbox block">
                <div className="inbox-head">
                  <h2>
                    {client ? "Projects" : follow ? "Schedule" : "Lead inbox"} <span>{filtered.length}</span>
                  </h2>
                  <div className="table-controls">
                    <div className="search-box">
                      <Search />
                      <input
                        aria-label="Search leads"
                        type="search"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setOffset(0);
                        }}
                        placeholder="Search leads…"
                      />
                    </div>
                    <div>
                      <SlidersHorizontal />
                      <Dropdown
                        label="Filter by status"
                        hideLabel
                        value={status}
                        onChange={(next) => {
                          setStatus(next);
                          setOffset(0);
                        }}
                        options={[
                          {
                            value: "All",
                            label: follow ? "All times" : client ? "All projects" : "All stages",
                          },
                          ...(follow ? ["Due now", "Upcoming"] : client ? projects : stages),
                        ]}
                      />
                    </div>
                    <div>
                      <ArrowDownWideNarrow />
                      <Dropdown
                        label="Sort by"
                        hideLabel
                        value={sort}
                        onChange={(next) => {
                          setSort(next);
                          setOffset(0);
                        }}
                        options={["Newest", ...(client ? [] : ["Next due"]), "Highest value", "Name"]}
                      />
                    </div>
                  </div>
                </div>
                <div className="lead-grid col-labels">
                  <span>{client ? "Client" : "Lead"}</span>
                  <span>{client ? "Project" : "Service"}</span>
                  <span>Stage</span>
                  <span>{client ? "Target date" : "Follow-up · IST"}</span>
                  <span>Value</span>
                  <span />
                </div>
                {filtered.slice(start, start + pageSize).map((l) => (
                  <button
                    key={l.id}
                    className="lead-grid lead-row"
                    aria-label={"Open " + l.name}
                    onClick={() => open(l.id)}
                  >
                    <span className="identity">
                      <span className="initial">{l.name.trim().charAt(0).toUpperCase()}</span>
                      <span>
                        <b>{l.name}</b>
                        <small>{l.businessName || l.email}</small>
                      </span>
                    </span>
                    <span className="row-service">
                      {(client && l.projectName) || serviceName(l.serviceRequested)}
                      <small>
                        {client ? (l.wonAt ? "Won " + stamp(l.wonAt) : "Won") : stamp(l.createdAt)}
                      </small>
                    </span>
                    <span className="row-stage">
                      <span className="tag" data-stage={client ? "Won" : l.status}>
                        {client ? l.projectStage || projects[0] : l.status}
                      </span>
                    </span>
                    <span className={due(l, now) ? "row-date overdue" : "row-date"}>
                      {client ? (
                        l.targetDate ? (
                          stamp(l.targetDate)
                        ) : (
                          "No target"
                        )
                      ) : l.followUpAt ? (
                        <>
                          {due(l, now) ? "Due · " : ""}
                          {ist(l.followUpAt).slice(0, 10) === ist(now).slice(0, 10)
                            ? "Today"
                            : stamp(l.followUpAt).replace(/ \d{4}$/, "")}
                          <small>{ist(l.followUpAt).slice(-5)}</small>
                        </>
                      ) : closed(l.status) ? (
                        "Closed"
                      ) : (
                        "Unscheduled"
                      )}
                    </span>
                    <span className="row-amount">{l.dealValue !== null ? money(l.dealValue) : "—"}</span>
                    <ChevronRight />
                  </button>
                ))}
                {filtered.length === 0 && (
                  <div className="empty">
                    <Inbox />
                    <h3>
                      {rows.length
                        ? "No matching leads"
                        : follow
                          ? "No follow-ups scheduled"
                          : client
                            ? "No won projects yet"
                            : "Your inbox is ready"}
                    </h3>
                    {rows.length ? (
                      <button className="crm-link" onClick={() => navigate(page)}>
                        Clear filters
                      </button>
                    ) : (
                      <p>
                        {client
                          ? "Mark an enquiry Won to start tracking a project."
                          : follow
                            ? "Set a reminder in a lead’s details."
                            : "Website enquiries and manually added leads will appear here."}
                      </p>
                    )}
                  </div>
                )}
                <div className="pages">
                  <span>
                    {filtered.length ? start + 1 : 0}–{Math.min(start + pageSize, filtered.length)} of{" "}
                    {filtered.length}
                  </span>
                  <button disabled={!start} onClick={() => setOffset(start - pageSize)}>
                    Previous
                  </button>
                  <button
                    disabled={start + pageSize >= filtered.length}
                    onClick={() => setOffset(start + pageSize)}
                  >
                    Next
                  </button>
                </div>
              </section>
            </>
          )}
        </div>
      </main>
      {panel?.show === "search" && (
        <Finder leads={leads} now={now} open={open} invoice={invoice} close={close} />
      )}
      {panel?.show === "new" && <NewLead onClose={close} onSave={saved} />}
      {panel?.show === "lead" && (
        <LeadDetails
          onBilling={() => {
            close();
            navigate("Billing");
            setBillingLead(panel.id);
          }}
          onClose={close}
          id={panel.id}
          onSave={saved}
        />
      )}
      {panel?.show === "alerts" && (
        <Drawer title="Notifications" onClose={close}>
          <div className="alert-list">
            {!!requests.length && (
              <button
                onClick={() => {
                  close();
                  navigate("Portal requests");
                }}
              >
                <KeyRound />
                <span>
                  <b>Portal requests</b>
                  <small>{requests.length} awaiting review</small>
                </span>
                <ChevronRight />
              </button>
            )}
            {!!alerts.length && <p>New enquiries and outstanding follow-ups</p>}
            {!pending && <p>You’re all caught up.</p>}
            {alerts.map((l) => (
              <button key={l.id} onClick={() => open(l.id)}>
                <Bell />
                <span>
                  <b>{l.name}</b>
                  <small>
                    {due(l, now)
                      ? "Follow-up due · " + stamp(l.followUpAt!, true)
                      : "New enquiry · " + stamp(l.createdAt, true)}
                  </small>
                </span>
                <ChevronRight />
              </button>
            ))}
            <button
              className="crm-link"
              onClick={() => {
                close();
                navigate("Settings");
              }}
            >
              <Settings2 /> Alert settings
            </button>
          </div>
        </Drawer>
      )}
    </div>
  );
}
