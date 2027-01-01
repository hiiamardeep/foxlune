import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { type Lead, ist, stamp, closed, serviceName } from "../lib/crm";
import { type AdminBill, billNumber, day } from "../lib/billing";
import { request } from "./client";
import { Drawer } from "./lead";

type Meeting = {
  id: string;
  title: string;
  startsAt: string;
  minutes: number;
  location: string;
  enquiryId: string | null;
  updatedAt: string;
};
type Entry = {
  type: "Meeting" | "Deadline" | "Follow-up" | "Invoice";
  label: string;
  date: string;
  time?: string;
  detail?: string;
  action: () => void;
};
type Props = {
  leads: Lead[];
  documents: AdminBill[];
  now: number;
  open: (id: string) => void;
  invoice: (id: string) => void;
};
const label = (l: Lead) =>
  l.businessName && l.businessName !== l.name ? l.businessName + " · " + l.name : l.name;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
export function Calendar({ leads, documents, now, open, invoice }: Props) {
  const [date, select] = useState(() => day());
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [editing, edit] = useState<Meeting | "new">();
  const [error, setError] = useState("");
  const serial = useRef(0);
  const load = useCallback(async () => {
    const token = ++serial.current;
    try {
      const list = await request<Meeting[]>("/api/meetings");
      if (token === serial.current) {
        setMeetings(list);
        setError("");
      }
    } catch (e) {
      if (token === serial.current) setError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [now, load]);
  const month = date.slice(0, 7);
  const start = new Date(month + "-01T00:00:00Z");
  const offset = (start.getUTCDay() + 6) % 7;
  const go = (n: number) => select(iso(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + n, 1)));
  const events: Entry[] = [];
  for (const m of meetings) {
    const owner = leads.find((l) => l.id === m.enquiryId);
    events.push({
      type: "Meeting",
      label: m.title,
      date: ist(m.startsAt).slice(0, 10),
      time: ist(m.startsAt).slice(11),
      detail: [m.minutes + " min", owner && label(owner), m.location].filter(Boolean).join(" · "),
      action: () => edit(m),
    });
  }
  for (const l of leads) {
    if (l.followUpAt && !closed(l.status))
      events.push({
        type: "Follow-up",
        label: label(l),
        date: ist(l.followUpAt).slice(0, 10),
        time: ist(l.followUpAt).slice(11),
        action: () => open(l.id),
      });
    if (l.status === "Won" && l.targetDate && l.projectStage !== "Delivered")
      events.push({
        type: "Deadline",
        label: l.projectName || serviceName(l.serviceRequested),
        date: l.targetDate.slice(0, 10),
        detail: label(l),
        action: () => open(l.id),
      });
  }
  for (const d of documents)
    if (d.kind === "Invoice" && d.status === "Issued")
      events.push({
        type: "Invoice",
        label: billNumber(d) + " · " + d.title,
        date: d.dueDate,
        detail: "Payment due",
        action: () => invoice(d.id),
      });
  events.sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || "")));
  const selected = events.filter((e) => e.date === date);
  const next = events.filter((e) => e.date > date).slice(0, 4);
  const cells = Array.from({ length: 42 }, (_, i) => iso(start.getTime() + (i - offset) * 86400000));
  return (
    <>
      {error && (
        <p className="crm-error" role="alert">
          {error} <button onClick={load}>Retry</button>
        </p>
      )}
      <div className="schedule">
        <section className="block month">
          <div className="line-head">
            <h2>{start.toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" })}</h2>
            <button className="square" aria-label="Previous month" onClick={() => go(-1)}>
              <ChevronLeft />
            </button>
            <button className="crm-btn" onClick={() => select(day())}>
              Today
            </button>
            <button className="square" aria-label="Next month" onClick={() => go(1)}>
              <ChevronRight />
            </button>
          </div>
          <div className="days">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <small key={d}>{d}</small>
            ))}
            {cells.map((d) => {
              const onDay = events.filter((e) => e.date === d);
              return (
                <button
                  key={d}
                  aria-current={d === day() ? "date" : undefined}
                  aria-pressed={date === d}
                  aria-label={stamp(d) + ", " + onDay.length + " events"}
                  className={d.startsWith(month) ? "" : "outside"}
                  onClick={() => select(d)}
                >
                  <span>{Number(d.slice(-2))}</span>
                  <div>
                    {onDay.slice(0, 2).map((e, i) => (
                      <small key={i} data-event={e.type} title={e.label}>
                        {e.time || e.type} {e.label}
                      </small>
                    ))}
                    {onDay.length > 2 && <small>+{onDay.length - 2}</small>}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
        <section className="block agenda">
          <div className="line-head">
            <h2>{stamp(date)}</h2>
            <small>IST</small>
          </div>
          <button className="crm-btn primary" onClick={() => edit("new")}>
            <Plus />
            Add meeting
          </button>
          {!selected.length && <p>Nothing scheduled for this day.</p>}
          {selected.map((e, i) => (
            <button className="entry" key={i} onClick={e.action}>
              <small data-event={e.type}>
                {e.type} · {e.time || "All day"}
              </small>
              <strong>{e.label}</strong>
              <small>{e.detail}</small>
            </button>
          ))}
          {!!next.length && <h3>Coming up</h3>}
          {next.map((e, i) => (
            <button className="entry" key={i} onClick={() => select(e.date)}>
              <small data-event={e.type}>
                {e.type} · {stamp(e.date)}
              </small>
              <strong>{e.label}</strong>
            </button>
          ))}
        </section>
      </div>
      {editing && (
        <MeetingEditor
          current={editing === "new" ? undefined : editing}
          leads={leads}
          date={date}
          close={() => edit(undefined)}
          saved={(m) => {
            edit(undefined);
            if (m) select(ist(m.startsAt).slice(0, 10));
            void load();
          }}
        />
      )}
    </>
  );
}
function MeetingEditor({
  current,
  leads,
  date,
  close,
  saved,
}: {
  current?: Meeting;
  leads: Lead[];
  date: string;
  close: () => void;
  saved: (m?: Meeting) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e?: FormEvent<HTMLFormElement>) {
    e?.preventDefault();
    if (busy || (!e && !window.confirm("Delete this meeting from the calendar?"))) return;
    const data = e ? Object.fromEntries(new FormData(e.currentTarget)) : null;
    setBusy(true);
    try {
      const m = await request<Meeting>("/api/meetings", !e ? "DELETE" : current ? "PATCH" : "POST", {
        id: current?.id,
        updatedAt: current?.updatedAt,
        ...(data
          ? {
              ...data,
              enquiryId: data.enquiryId || null,
              minutes: Number(data.minutes),
              startsAt: new Date(data.startsAt + ":00+05:30").toISOString(),
            }
          : {}),
      });
      saved(m);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <Drawer title={current ? "Edit meeting" : "Add meeting"} onClose={() => !busy && close()}>
      <form className="lead-form" onSubmit={submit}>
        <label>
          Meeting title
          <input required name="title" maxLength={160} defaultValue={current?.title} />
        </label>
        <label>
          Starts at (IST)
          <input
            required
            name="startsAt"
            type="datetime-local"
            defaultValue={current ? ist(current.startsAt) : date + "T10:00"}
          />
        </label>
        <label>
          Minutes
          <input
            required
            type="number"
            min="1"
            max="1440"
            name="minutes"
            defaultValue={current?.minutes ?? 30}
          />
        </label>
        <label>
          Client or lead
          <select name="enquiryId" defaultValue={current?.enquiryId ?? ""}>
            <option value="">No client</option>
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {label(l)} · {l.email}
              </option>
            ))}
          </select>
        </label>
        <label>
          Location or meeting link
          <input name="location" maxLength={400} defaultValue={current?.location} />
        </label>
        <small>Only shown in the workspace. No invitations will be sent.</small>
        {error && (
          <p role="alert" className="crm-error">
            {error}
          </p>
        )}
        <button className="crm-btn primary" disabled={busy}>
          Save meeting
        </button>
        {current && (
          <button type="button" className="crm-link" disabled={busy} onClick={() => void submit()}>
            <Trash2 />
            Delete meeting
          </button>
        )}
      </form>
    </Drawer>
  );
}
