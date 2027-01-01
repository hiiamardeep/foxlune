import { useEffect, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { type Lead, ist, serviceName, stamp } from "../lib/crm";
import { type AdminBill, type BillingData, amount, billNumber, total } from "../lib/billing";
import { Drawer } from "./lead";
import { request } from "./client";

export type Props = {
  leads: Lead[];
  documents: AdminBill[];
  now: number;
  open: (id: string) => void;
  invoice: (id: string) => void;
};

export function Documents({
  now,
  children,
}: {
  now: number;
  children: (docs: AdminBill[]) => React.ReactNode;
}) {
  const [documents, setDocuments] = useState<AdminBill[]>();
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    request<BillingData>("/api/billing")
      .then((response) => {
        if (active) {
          setDocuments(response.documents);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [now, retry]);
  if (error)
    return (
      <p className="crm-error" role="alert">
        {error} <button onClick={() => setRetry((n) => n + 1)}>Retry</button>
      </p>
    );
  return documents ? children(documents) : <p role="status">Loading billing…</p>;
}

const client = (l: Lead) =>
  l.businessName && l.businessName !== l.name ? l.businessName + " · " + l.name : l.name;
export function Finder({
  leads,
  open,
  invoice,
  close,
  now,
}: Omit<Props, "documents"> & { close: () => void }) {
  const [query, setQuery] = useState("");
  const clients = new Map(leads.map((l) => [l.id, l]));
  const terms = query.toLowerCase().trim().split(/\s+/);
  const matches = (...values: (string | null | undefined)[]) => {
    const text = values.join(" ").toLowerCase();
    return terms.every((word) => text.includes(word));
  };
  const rows = leads.filter((l) =>
    matches(
      client(l),
      l.email,
      l.reference,
      l.phone,
      l.status,
      l.projectName,
      serviceName(l.serviceRequested),
      l.projectStage,
    ),
  );
  return (
    <Drawer title="Search workspace" onClose={close}>
      <label className="finder">
        <Search />
        <input
          autoFocus
          type="search"
          placeholder="Client, project or invoice…"
          aria-label="Client, project or invoice"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <section className="results">
        <h3>Clients, leads and projects</h3>
        {!rows.length && <p>No matches</p>}
        {rows.map((l) => (
          <button key={l.id} onClick={() => open(l.id)}>
            <span>
              <strong>{client(l)}</strong>
              <small>
                {[l.projectName || serviceName(l.serviceRequested), l.projectStage || l.status, l.email].join(
                  " · ",
                )}
              </small>
            </span>
            <ChevronRight />
          </button>
        ))}
        <h3>Invoices and quotes</h3>
        <Documents now={now}>
          {(docs) => {
            const results = docs.filter((d) => {
              const l = clients.get(d.enquiryId);
              return matches(
                d.title,
                billNumber(d),
                d.kind,
                d.status,
                l && client(l),
                l?.email,
                l?.projectName,
              );
            });
            return results.length ? (
              results.map((d) => (
                <button key={d.id} onClick={() => invoice(d.id)}>
                  <span>
                    <strong>
                      {billNumber(d)} · {d.title}
                    </strong>
                    <small>
                      {clients.get(d.enquiryId)?.name} · {amount(total(d.items))} · {d.status}
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))
            ) : (
              <p>No matches</p>
            );
          }}
        </Documents>
      </section>
    </Drawer>
  );
}

function summarize(leads: Lead[], documents: AdminBill[], now: number) {
  const invoices = documents.filter((d) => d.kind === "Invoice");
  const unpaid = invoices
    .filter((d) => d.status === "Issued")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const received = new Map<string, number>();
  const monthly = new Map<string, number>();
  const today = ist(now).slice(0, 10);
  for (const d of invoices) {
    if (d.status !== "Paid" || !d.paidAt) continue;
    const month = ist(d.paidAt).slice(0, 7);
    const value = total(d.items);
    received.set(d.enquiryId, (received.get(d.enquiryId) ?? 0) + value);
    monthly.set(month, (monthly.get(month) ?? 0) + value);
  }
  const services = new Map<string, { cost: number; revenue: number; missing: Lead[] }>();
  for (const l of leads) {
    if (l.status !== "Won" && !received.has(l.id) && l.deliveryCost === null) continue;
    const key = serviceName(l.serviceRequested?.split(" / ")[0] || "");
    const group = services.get(key) ?? { revenue: 0, cost: 0, missing: [] as Lead[] };
    group.revenue += received.get(l.id) ?? 0;
    if (l.deliveryCost === null) group.missing.push(l);
    else group.cost += 100 * l.deliveryCost;
    services.set(key, group);
  }
  const start = new Date(today);
  const months = Array.from({ length: 12 }, (_, i) => {
    const date = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() - 11 + i, 1));
    return {
      label: date.toLocaleDateString("en-IN", { timeZone: "UTC", month: "short", year: "2-digit" }),
      value: monthly.get(date.toISOString().slice(0, 7)) ?? 0,
    };
  });
  return { unpaid, months, services, today };
}
export function Financials({ leads, documents, now, open, invoice }: Props) {
  const { unpaid, months, services, today } = summarize(leads, documents, now);
  const max = Math.max(1, ...months.map((m) => m.value));
  const clients = new Map(leads.map((l) => [l.id, client(l)]));
  const sum = (docs: AdminBill[]) => amount(docs.reduce((a, d) => a + total(d.items), 0));
  return (
    <>
      <div className="insights cash">
        <section className="block">
          <h2>Monthly revenue</h2>
          <strong>{amount(months.reduce((x, m) => x + m.value, 0))}</strong>
          <p>Paid invoices over the last 12 months · IST</p>
          {months.map((m) => (
            <div className="revenue" key={m.label}>
              <span>{m.label}</span>
              <div>
                <i style={{ width: (100 * m.value) / max + "%" }} />
              </div>
              <b>{amount(m.value)}</b>
            </div>
          ))}
        </section>
        <section className="block">
          <h2>Outstanding payments</h2>
          <strong>{sum(unpaid)}</strong>
          <p>
            {unpaid.length} unpaid · {sum(unpaid.filter((d) => d.dueDate < today))} overdue
          </p>
          <div className="results">
            {!unpaid.length && <p>No open invoices.</p>}
            {unpaid.map((d) => (
              <button key={d.id} onClick={() => invoice(d.id)}>
                <span>
                  <strong>{clients.get(d.enquiryId)}</strong>
                  <small className={d.dueDate < today ? "overdue" : ""}>
                    {billNumber(d)} · {d.dueDate < today ? "Overdue" : "Due"} {stamp(d.dueDate)}
                  </small>
                </span>
                <b>{amount(total(d.items))}</b>
              </button>
            ))}
          </div>
        </section>
      </div>
      <section className="block profitability">
        <h2>Profitability by service</h2>
        <p>
          All paid invoices less recorded delivery costs, grouped by the lead’s service. Enter zero for a
          project with no cost. Missing costs leave profit and margin blank.
        </p>
        {!services.size ? (
          <p>Win a deal or record a payment to see results.</p>
        ) : (
          <>
            <div className="profit-table">
              <table>
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Received</th>
                    <th>Recorded costs</th>
                    <th>Profit</th>
                    <th>Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from(services, ([name, s]) => {
                    const profit = s.revenue - s.cost;
                    return (
                      <tr key={name}>
                        <th>{name}</th>
                        <td>{amount(s.revenue)}</td>
                        <td>
                          {amount(s.cost)}
                          {!!s.missing.length && <small>{s.missing.length} missing</small>}
                        </td>
                        <td>{s.missing.length ? "—" : amount(profit)}</td>
                        <td>
                          {s.missing.length || !s.revenue
                            ? "—"
                            : ((profit * 100) / s.revenue).toFixed(1) + "%"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {Array.from(services)
              .flatMap(([, s]) => s.missing)
              .map((l) => (
                <button key={l.id} className="crm-link" onClick={() => open(l.id)}>
                  Add cost for {client(l)} <ChevronRight />
                </button>
              ))}
          </>
        )}
      </section>
    </>
  );
}
