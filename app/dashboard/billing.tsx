import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Copy, FileText, Link2, Plus, Trash2, ChevronRight, ReceiptText } from "lucide-react";
import { type Lead, serviceName, stamp } from "../lib/crm";
import {
  amount,
  billNumber,
  day,
  paise,
  state,
  total,
  type Kind,
  type AdminBill,
  type BillingData,
} from "../lib/billing";
import { DocumentView, Status } from "../ui/bill";
import { Drawer } from "./lead";
import { request } from "./client";

type Panel = { show: "create"; kind: Kind } | { show: "view" | "edit"; id: string };
const label = (lead: Lead) =>
  [lead.businessName, lead.name, lead.email, lead.reference.slice(-8)].filter(Boolean).join(" · ");
const types: Kind[] = ["Quote", "Invoice"];
export function Billing({
  leads,
  initial,
  now,
  documentId,
}: {
  documentId?: string;
  leads: Lead[];
  initial: string;
  now: number;
}) {
  const [data, setData] = useState<BillingData>();
  const [filter, setFilter] = useState(initial);
  const [kind, setKind] = useState("All");
  const [panel, setPanel] = useState<Panel | null>(documentId ? { show: "view", id: documentId } : null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const sequence = useRef(0);
  const load = useCallback(async () => {
    const ticket = ++sequence.current;
    try {
      const result = await request<BillingData>("/api/billing");
      if (ticket === sequence.current) {
        setData(result);
        setError("");
      }
    } catch (e) {
      if (ticket === sequence.current) setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [now, load]);
  const docs = data?.documents || [];
  const selected = leads.find((l) => l.id === filter);
  const current = panel && "id" in panel ? docs.find((d) => d.id === panel.id) : null;
  const owner = leads.find((l) => l.id === current?.enquiryId);
  const converted = docs.find((d) => d.quoteId === current?.id);
  const filtered = docs.filter(
    (d) => (!filter || filter === d.enquiryId) && (kind === "All" || kind === d.kind),
  );
  const invoices = docs.filter((d) => d.kind === "Invoice" && (!filter || filter === d.enquiryId));
  const sum = (status: string) =>
    amount(invoices.filter((d) => d.status === status).reduce((a, d) => a + total(d.items), 0));
  function show(next: Panel | null) {
    setPanel(next);
    setMessage("");
  }
  async function mutate(input: object) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const { document } = await request<{ document: AdminBill }>("/api/billing", "POST", input);
      await load();
      setKind("All");
      show({ show: "view", id: document.id });
    } catch (e) {
      setMessage((e as Error).message);
      await load();
    } finally {
      setBusy(false);
    }
  }
  function act(action: string, question?: string) {
    if (!current || (question && !window.confirm(question))) return;
    void mutate({ action, id: current.id, version: current.version });
  }
  if (!data && !error) return <p>Loading billing…</p>;
  return (
    <>
      {error && (
        <p role="alert" className="crm-error">
          {error} <button onClick={load}>Retry</button>
        </p>
      )}
      <section className="block billing-list">
        <div className="bill-line">
          <h2>
            <ReceiptText /> Documents
          </h2>
          <div className="bill-actions">
            {types.map((type) => (
              <button
                key={type}
                disabled={!leads.length}
                className={"crm-btn" + (type === "Quote" ? " primary" : "")}
                onClick={() => show({ show: "create", kind: type })}
              >
                <Plus />
                New {type.toLowerCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="bill-filters">
          <label>
            Enquiry or client
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All enquiries and clients</option>
              {leads.map((l) => (
                <option key={l.id} value={l.id}>
                  {label(l)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Document type
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="All">All documents</option>
              {types.map((k) => (
                <option key={k} value={k}>
                  {k === "Quote" ? "Quotations" : "Invoices"}
                </option>
              ))}
            </select>
          </label>
        </div>
        {selected ? (
          <Access
            key={selected.id}
            lead={selected}
            expires={data?.access.find((a) => a.enquiryId === filter)?.expiresAt}
            reload={load}
          />
        ) : (
          <p className="bill-tip">Select an enquiry to create or revoke its client portal link.</p>
        )}
        <div className="bill-summary">
          <div>
            <small>Outstanding</small>
            <strong>{sum("Issued")}</strong>
          </div>
          <div>
            <small>Paid</small>
            <strong>{sum("Paid")}</strong>
          </div>
        </div>
        {filtered.map((doc) => (
          <button key={doc.id} className="bill-row" onClick={() => show({ show: "view", id: doc.id })}>
            <FileText />
            <span>
              <strong>{doc.title}</strong>
              <small>
                {billNumber(doc)} · {leads.find((l) => l.id === doc.enquiryId)?.name}
              </small>
            </span>
            <Status bill={doc} />
            <span>
              <b>{amount(total(doc.items))}</b>
              <small>
                {doc.kind === "Quote" ? "Valid until " : "Due "}
                {stamp(doc.dueDate)}
              </small>
            </span>
            <ChevronRight />
          </button>
        ))}
        {!filtered.length && (
          <div className="bill-empty">
            <FileText />
            <h3>No documents here yet</h3>
            <p>
              {leads.length
                ? "Create a quote or invoice. Only published documents appear in the portal."
                : "Add a lead in Enquiries to start a quote or invoice."}
            </p>
          </div>
        )}
      </section>
      {panel && (
        <Drawer
          title={
            panel.show === "create"
              ? "New " + panel.kind.toLowerCase()
              : panel.show === "edit"
                ? "Edit draft"
                : current?.kind === "Quote"
                  ? "Quotation"
                  : "Invoice"
          }
          onClose={() => {
            if (!busy) show(null);
          }}
        >
          {panel.show === "create" || (panel.show === "edit" && current) ? (
            <Editor
              key={current?.id || "new"}
              initial={selected}
              leads={leads}
              kind={panel.show === "create" ? panel.kind : current!.kind}
              doc={current || undefined}
              busy={busy}
              submit={mutate}
              error={message}
            />
          ) : current && owner ? (
            <div className="lead-form">
              <div>
                <h3>{owner.businessName || owner.name}</h3>
                <p>{owner.email}</p>
              </div>
              <DocumentView bill={current} admin />
              {current.status === "Draft" && (
                <p>
                  This draft is private. Publishing locks the contents and makes it visible to anyone with
                  this enquiry’s portal link.
                </p>
              )}
              {message && (
                <p role="alert" className="crm-error">
                  {message}
                </p>
              )}
              <div className="bill-actions">
                {current.status === "Draft" && (
                  <>
                    <button
                      disabled={busy}
                      className="crm-btn"
                      onClick={() => show({ show: "edit", id: current.id })}
                    >
                      Edit draft
                    </button>
                    <button
                      disabled={busy}
                      className="crm-btn primary"
                      onClick={() =>
                        act(
                          "issue",
                          "Publish " +
                            billNumber(current) +
                            " to " +
                            owner.name +
                            "’s portal? The contents will be locked.",
                        )
                      }
                    >
                      Publish to portal
                    </button>
                  </>
                )}
                {current.status === "Accepted" &&
                  (converted ? (
                    <button className="crm-btn" onClick={() => show({ show: "view", id: converted.id })}>
                      View {billNumber(converted)}
                    </button>
                  ) : (
                    <button disabled={busy} className="crm-btn primary" onClick={() => act("convert")}>
                      Create invoice from quote
                    </button>
                  ))}
                {current.kind === "Invoice" && current.status === "Issued" && (
                  <button
                    disabled={busy}
                    className="crm-btn primary"
                    onClick={() =>
                      act(
                        "paid",
                        "Confirm receipt of " +
                          amount(total(current.items)) +
                          " for " +
                          billNumber(current) +
                          "?",
                      )
                    }
                  >
                    Mark as paid
                  </button>
                )}
                {current.status === "Paid" && (
                  <button
                    disabled={busy}
                    className="crm-btn"
                    onClick={() => act("unpaid", "Remove this payment record and reopen the invoice?")}
                  >
                    Undo payment
                  </button>
                )}
                {["Draft", "Issued"].includes(current.status) && (
                  <button
                    disabled={busy}
                    className="crm-btn"
                    onClick={() => act("void", "Void " + billNumber(current) + "? This cannot be undone.")}
                  >
                    Void
                  </button>
                )}
              </div>
              <button
                className="crm-link"
                onClick={() => {
                  setFilter(owner.id);
                  show(null);
                  window.scrollTo(0, 0);
                }}
              >
                <Link2 />
                Manage client portal
              </button>
            </div>
          ) : (
            <p>Refresh to view the latest document.</p>
          )}
        </Drawer>
      )}
    </>
  );
}

function Access({ lead, expires, reload }: { lead: Lead; expires?: string; reload: () => Promise<void> }) {
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  async function update(action: "revoke" | "invite") {
    if (
      busy ||
      (expires &&
        !window.confirm(
          action === "revoke"
            ? "Revoke this link and end client access?"
            : "Replace the link? The old link and existing client access will stop working.",
        ))
    )
      return;
    setBusy(true);
    setNotice("");
    try {
      const result = await request<{ link?: string }>("/api/billing/access", "POST", {
        enquiryId: lead.id,
        action,
      });
      setLink(result.link || "");
      await reload();
      setNotice(
        result.link
          ? "Copy this private link before leaving this view. It’s shown only once."
          : "Portal access revoked.",
      );
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="access-box">
      <h3>Client portal</h3>
      <p>
        {expires ? "Active until " + stamp(expires, true) + " IST." : "Access is off."} Anyone with the link
        can view this project and its published documents, and respond to quotes. Share it privately with{" "}
        {lead.name}.
      </p>
      <div className="bill-actions">
        <button disabled={busy} className="crm-btn" onClick={() => update("invite")}>
          <Link2 />
          {expires ? "Replace link" : "Create 30-day link"}
        </button>
        {expires && (
          <button disabled={busy} className="crm-btn" onClick={() => update("revoke")}>
            Revoke access
          </button>
        )}
      </div>
      {link && (
        <div className="copy-link">
          <input
            readOnly
            value={link}
            aria-label="Private portal link"
            onFocus={(e) => e.currentTarget.select()}
          />
          <button
            className="crm-btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(link);
                setNotice("Link copied.");
              } catch {
                setNotice("Select the link and copy it manually.");
              }
            }}
          >
            <Copy />
            Copy
          </button>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
    </section>
  );
}

const newRow = () => ({ description: "", quantity: "1", price: "" });
function Editor({
  leads,
  doc,
  kind,
  initial,
  submit,
  busy,
  error,
}: {
  leads: Lead[];
  doc?: AdminBill;
  kind: Kind;
  initial?: Lead;
  submit: (input: object) => void;
  busy: boolean;
  error: string;
}) {
  const [version] = useState(doc?.version);
  const [rows, setRows] = useState(
    doc?.items.map((i) => ({
      description: i.description,
      quantity: String(i.quantity),
      price: (i.rate / 100).toFixed(2),
    })) || [newRow()],
  );
  const [client, setClient] = useState(doc?.enquiryId || initial?.id || "");
  const lead = leads.find((l) => l.id === client);
  const items = rows.map((r) => ({
    description: r.description,
    quantity: Number(r.quantity),
    rate: paise(r.price),
  }));
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    submit({
      ...fields,
      action: doc ? "edit" : "create",
      version,
      id: doc?.id,
      enquiryId: client,
      kind,
      items,
    });
  }
  return (
    <form className="lead-form" onSubmit={save}>
      <label>
        Enquiry or client
        <select value={client} disabled={!!doc} required onChange={(e) => setClient(e.target.value)}>
          <option value="">Select an enquiry</option>
          {leads.map((l) => (
            <option key={l.id} value={l.id}>
              {label(l)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Title
        <input
          name="title"
          key={client}
          maxLength={150}
          required
          defaultValue={
            doc?.title ||
            lead?.projectName ||
            (lead?.serviceRequested ? serviceName(lead.serviceRequested) : "")
          }
          placeholder="Project or service"
        />
      </label>
      <label>
        {kind === "Quote" ? "Valid until" : "Due date"}
        <input required type="date" min={day()} name="dueDate" defaultValue={doc?.dueDate || day(14)} />
      </label>
      {rows.map((row, i) => {
        function change(field: keyof typeof row, value: string) {
          setRows(rows.map((r, n) => (i === n ? { ...r, [field]: value } : r)));
        }
        return (
          <fieldset key={i} className="bill-item">
            <div className="bill-line">
              <strong>Item {i + 1}</strong>
              {rows.length > 1 && (
                <button
                  type="button"
                  className="square"
                  aria-label={"Remove item " + (i + 1)}
                  onClick={() => setRows(rows.filter((_, n) => n !== i))}
                >
                  <Trash2 />
                </button>
              )}
            </div>
            <label>
              Description
              <input
                required
                maxLength={180}
                placeholder="Work or deliverable"
                value={row.description}
                onChange={(e) => change("description", e.target.value)}
              />
            </label>
            <div className="row-pair">
              <label>
                Quantity
                <input
                  type="number"
                  required
                  min={1}
                  max={9999}
                  value={row.quantity}
                  onChange={(e) => change("quantity", e.target.value)}
                />
              </label>
              <label>
                Rate (₹)
                <input
                  type="text"
                  inputMode="decimal"
                  pattern="[0-9]{1,8}([.][0-9]{1,2})?"
                  placeholder="0.00"
                  required
                  value={row.price}
                  onChange={(e) => change("price", e.target.value)}
                />
              </label>
            </div>
          </fieldset>
        );
      })}
      <div className="bill-line">
        <button
          className="crm-link"
          type="button"
          disabled={rows.length >= 30}
          onClick={() => setRows([...rows, newRow()])}
        >
          <Plus />
          Add item
        </button>
        <strong>Total {amount(total(items))}</strong>
      </div>
      <label>
        Notes and terms
        <textarea
          name="notes"
          defaultValue={doc?.notes}
          rows={3}
          maxLength={1500}
          placeholder={
            kind === "Quote" ? "Scope, exclusions and next steps" : "Payment instructions or terms"
          }
        />
      </label>
      {error && (
        <p role="alert" className="crm-error">
          {error}
        </p>
      )}
      <button disabled={busy} className="crm-btn primary">
        {busy ? "Saving…" : "Save draft"}
      </button>
    </form>
  );
}
