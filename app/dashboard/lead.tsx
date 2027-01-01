import { useState, useRef, useEffect, type ReactNode, type FormEvent } from "react";
import { Mail, Phone, X, MessageSquare, CircleCheck, CalendarClock, ArrowRight, Clock3 } from "lucide-react";
import {
  type Lead,
  type Detail,
  projects,
  sources,
  stages,
  closed,
  stamp,
  ist,
  serviceName,
} from "../lib/crm";
import { request } from "./client";

type Props = { onClose: () => void; onSave: (lead: Lead) => void };
export function Drawer({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="drawer-head">
        <h2>{title}</h2>
        <button className="square" aria-label="Close panel" onClick={onClose}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function NewLead({ onClose, onSave }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const { enquiry } = await request<{ enquiry: Lead }>("/api/enquiry", "POST", values);
      onSave(enquiry);
      onClose();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <Drawer title="Add lead" onClose={onClose}>
      <form onSubmit={submit} className="lead-form">
        <label>
          Full name
          <input required name="name" maxLength={191} />
        </label>
        <label>
          Email address
          <input required name="email" type="email" maxLength={254} />
        </label>
        <div className="row-pair">
          <label>
            Phone
            <input name="phone" type="tel" maxLength={20} />
          </label>
          <label>
            Business
            <input name="businessName" maxLength={191} />
          </label>
        </div>
        <label>
          Service requested
          <input name="serviceRequested" maxLength={100} placeholder="Website, Flutter app, local SEO…" />
        </label>
        <div className="row-pair">
          <label>
            Budget
            <input name="budget" placeholder="₹" maxLength={50} />
          </label>
          <label>
            Source
            <select name="source">
              {sources.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Enquiry brief
          <textarea name="message" required maxLength={5000} rows={4} />
        </label>
        <p className="hint">The first follow-up will be due in 24 hours.</p>
        {error && (
          <p role="alert" className="crm-error">
            {error}
          </p>
        )}
        <button disabled={busy} className="crm-btn primary">
          {busy ? "Adding…" : "Add lead"}
          <ArrowRight />
        </button>
      </form>
    </Drawer>
  );
}

export function LeadDetails({
  id,
  onClose,
  onSave,
  onBilling,
}: Props & { id: string; onBilling: () => void }) {
  const [lead, setLead] = useState<Detail>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    request<{ enquiry: Detail }>("/api/enquiry/" + id)
      .then(({ enquiry }) => {
        if (active) setLead(enquiry);
      })
      .catch(() => {
        if (active) setError("Could not load the lead. Please reopen it.");
      });
    return () => {
      active = false;
    };
  }, [id]);
  return (
    <Drawer title="Lead details" onClose={onClose}>
      {lead ? (
        <EditLead
          lead={lead}
          onBilling={onBilling}
          key={lead.updatedAt}
          notice={notice}
          save={(data) => {
            setLead(data);
            onSave(data);
            setNotice("Changes saved");
          }}
        />
      ) : (
        <p className="lead-form" role="status">
          {error || "Loading…"}
        </p>
      )}
    </Drawer>
  );
}

function EditLead({
  lead,
  save,
  notice,
  onBilling,
}: {
  onBilling: () => void;
  lead: Detail;
  save: (lead: Detail) => void;
  notice: string;
}) {
  const [stage, setStage] = useState(lead.status);
  const [when, setWhen] = useState(lead.followUpAt ? ist(lead.followUpAt) : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [changed, setChanged] = useState(false);
  const [showNotice, setShowNotice] = useState(!!notice);
  const dial = lead.phone?.replace(/[^\d+]/g, "");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const input = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const { enquiry } = await request<{ enquiry: Detail }>("/api/enquiry/" + lead.id, "PATCH", {
        ...input,
        status: stage,
        updatedAt: lead.updatedAt,
        deliveryCost: input.deliveryCost === "" ? null : Number(input.deliveryCost),
        dealValue: input.dealValue === "" ? null : Number(input.dealValue),
        followUpAt:
          !when || closed(stage)
            ? null
            : lead.followUpAt && ist(lead.followUpAt) === when
              ? lead.followUpAt
              : new Date(when + ":00+05:30").toISOString(),
        targetDate: input.targetDate === "" ? null : input.targetDate,
      });
      save(enquiry);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  function dirty() {
    setShowNotice(false);
    setChanged(true);
  }
  return (
    <>
      <section className="lead-profile">
        <span className="initial">{lead.name.charAt(0).toUpperCase()}</span>
        <div>
          <h3>{lead.name}</h3>
          <p>
            {lead.businessName || "Individual"} · {lead.source}
          </p>
        </div>
        <div className="contact-actions">
          <a href={"mailto:" + encodeURIComponent(lead.email).replace("%40", "@")}>
            <Mail />
            {lead.email}
          </a>
          {dial && (
            <a href={"tel:" + dial}>
              <Phone />
              {lead.phone}
            </a>
          )}
        </div>
      </section>
      <section className="brief">
        <strong>{serviceName(lead.serviceRequested)}</strong>
        <p>{lead.message}</p>
        <p>Budget · {lead.budget || "Not specified"}</p>
        <small>{lead.reference}</small>
        <div>
          <button type="button" disabled={changed} className="crm-link" onClick={onBilling}>
            Billing and client portal <ArrowRight />
          </button>
        </div>
        {changed && <small>Save changes before opening billing.</small>}
      </section>
      <form className="lead-form" onSubmit={submit} onChange={dirty}>
        <div className="row-pair">
          <label>
            Stage
            <select value={stage} onChange={(e) => setStage(e.target.value)}>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Deal value (₹)
            <input
              name="dealValue"
              type="number"
              min="0"
              step="1"
              max="999999999"
              placeholder="Not valued"
              defaultValue={lead.dealValue ?? ""}
            />
          </label>
        </div>
        <label>
          Delivery cost (₹)
          <input
            name="deliveryCost"
            type="number"
            min="0"
            step="1"
            max="999999999"
            placeholder="Leave blank if unknown"
            defaultValue={lead.deliveryCost ?? ""}
          />
        </label>
        {stage === "Won" ? (
          <>
            <label>
              Project name
              <input
                name="projectName"
                maxLength={160}
                defaultValue={lead.projectName ?? ""}
                placeholder="Use the service name"
              />
            </label>
            <div className="row-pair">
              <label>
                Project stage
                <select name="projectStage" defaultValue={lead.projectStage ?? projects[0]}>
                  {projects.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Target date
                <input name="targetDate" type="date" defaultValue={lead.targetDate?.slice(0, 10)} />
              </label>
            </div>
          </>
        ) : (
          !closed(stage) && (
            <div className="follow-edit">
              <label>
                Next follow-up (IST)
                <input
                  type="datetime-local"
                  value={when}
                  min="2000-01-01T00:00"
                  max="2099-12-31T23:59"
                  onChange={(e) => setWhen(e.target.value)}
                />
              </label>
              <div>
                {[1, 3, 7].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => {
                      dirty();
                      setWhen(ist(Date.now() + days * 86400000));
                    }}
                  >
                    {days === 1 ? "Tomorrow" : "In " + days + " days"}
                  </button>
                ))}
                {when && (
                  <button
                    type="button"
                    onClick={() => {
                      dirty();
                      setWhen("");
                    }}
                  >
                    <CircleCheck /> Done
                  </button>
                )}
              </div>
            </div>
          )
        )}
        {closed(stage) && lead.followUpAt && <p className="hint">Saving closes the sales reminder.</p>}
        <label>
          Internal note
          <textarea name="note" rows={3} maxLength={4000} placeholder="Add a private note to the timeline…" />
        </label>
        {error && (
          <p role="alert" className="crm-error">
            {error}
          </p>
        )}
        <div className="save-line">
          <button className="crm-btn primary" disabled={!changed || busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
          {showNotice && (
            <span role="status">
              <CircleCheck /> {notice}
            </span>
          )}
        </div>
      </form>
      <section className="history">
        <h3>Activity</h3>
        {lead.activity.map((entry) => (
          <article key={entry.id}>
            {entry.kind === "note" ? <MessageSquare /> : <Clock3 />}
            <div>
              <small>
                {entry.kind === "note" ? "Private note" : "Update"} · {stamp(entry.createdAt, true)}
              </small>
              <p>{entry.body}</p>
            </div>
          </article>
        ))}
        <article>
          <CalendarClock />
          <div>
            <small>{stamp(lead.createdAt, true)}</small>
            <p>Enquiry received via {lead.source}</p>
          </div>
        </article>
      </section>
    </>
  );
}
