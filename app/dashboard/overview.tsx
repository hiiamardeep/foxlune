import { Traffic } from "./traffic";
import {
  BriefcaseBusiness,
  IndianRupee,
  CalendarClock,
  Inbox,
  ShieldCheck,
  KeyRound,
  Mail,
  CircleCheck,
  Target,
  ChartColumn,
} from "lucide-react";
import { type Lead, money, stages, due, closed, serviceName, ist } from "../lib/crm";
import { AccountForm } from "../ui/account";

export function Stats({ leads, now, report = false }: { leads: Lead[]; now: number; report?: boolean }) {
  const won = leads.filter((l) => l.status === "Won");
  const open = leads.filter((l) => !closed(l.status));
  const value = (rows: Lead[]) => money(rows.reduce((sum, l) => sum + (l.dealValue ?? 0), 0));
  const waiting = leads.filter((l) => l.status === "New").length;
  const rate = leads.length ? Number(((100 * won.length) / leads.length).toFixed(1)) + "%" : "—";
  const valued = won.filter((l) => l.dealValue !== null).length;
  const upcoming = open.filter(
    (l) => l.followUpAt && ist(l.followUpAt).slice(0, 10) === ist(now).slice(0, 10) && !due(l, now),
  ).length;
  const items = [
    { label: "Total leads", count: leads.length, caption: waiting + " new", icon: Inbox },
    report
      ? {
          label: "Pipeline value",
          count: value(open),
          caption: open.length + " open deals",
          icon: BriefcaseBusiness,
        }
      : {
          label: "Follow-ups due",
          count: open.filter((l) => due(l, now)).length,
          caption: upcoming + " later today",
          icon: CalendarClock,
        },
    { label: "Conversion", count: rate, caption: won.length + " won of " + leads.length, icon: Target },
    {
      label: "Won deal value",
      count: value(won),
      caption: valued === 1 ? "1 valued deal" : valued + " valued deals",
      icon: IndianRupee,
    },
  ];
  return (
    <div className="stats">
      {items.map(({ label, count, caption, icon: Icon }) => (
        <div key={label}>
          <span className="stat-icon">
            <Icon />
          </span>
          <p>{label}</p>
          <strong>{count}</strong>
          <small>{caption}</small>
        </div>
      ))}
    </div>
  );
}

export function Reports({ leads, now }: { leads: Lead[]; now: number }) {
  const services = new Map<string, { count: number; won: number; value: number }>();
  for (const l of leads) {
    const name = serviceName(l.serviceRequested?.split(" / ")[0] || "");
    const bucket = services.get(name) || { count: 0, won: 0, value: 0 };
    bucket.count++;
    if (l.status === "Won") {
      bucket.won++;
      bucket.value += l.dealValue || 0;
    }
    services.set(name, bucket);
  }
  return (
    <>
      <Stats report leads={leads} now={now} />
      <div className="insights">
        <section className="block">
          <h2>
            <ChartColumn /> Leads by stage
          </h2>
          {stages.map((s) => {
            const count = leads.filter((l) => l.status === s).length;
            return (
              <div className="bar-row" key={s}>
                <span>{s}</span>
                <div>
                  <i style={{ width: (100 * count) / (leads.length || 1) + "%" }} />
                </div>
                <b>{count}</b>
              </div>
            );
          })}
        </section>
        <section className="block">
          <h2>
            <BriefcaseBusiness /> Services
          </h2>
          <div className="report-row">
            <span>Service</span>
            <span>Leads</span>
            <span>Won</span>
            <span>Deal value</span>
          </div>
          {Array.from(services)
            .sort((a, b) => b[1].value - a[1].value)
            .map(([name, d]) => (
              <div className="report-row" key={name}>
                <b>{name}</b>
                <span>{d.count}</span>
                <span>{d.won}</span>
                <b>{money(d.value)}</b>
              </div>
            ))}
          {!services.size && <p>No enquiries yet.</p>}
        </section>
      </div>
      <p className="hint">
        All time. Conversion is the share of leads marked Won. Won and pipeline totals use the deal values you
        enter. They exclude unvalued deals and don’t track payments.
      </p>
      <Traffic leads={leads} now={now} />
    </>
  );
}

export function Settings({ email, leads }: { email: boolean; leads: Lead[] }) {
  const alerts = leads.flatMap((l) => (l.alert ? [l.alert] : []));
  const accepted = alerts.filter((a) => a.acceptedAt).length;
  const failed = leads.filter(
    (l) =>
      l.alert &&
      !l.alert.acceptedAt &&
      (l.alert.attempts >= 4 || Date.now() - Date.parse(l.createdAt) > 23 * 3600000),
  ).length;
  return (
    <div className="settings">
      <section className="block">
        <h2>
          <Mail /> Enquiry alerts
        </h2>
        <strong>
          <CircleCheck /> Dashboard alerts on
        </strong>
        <p>
          New website enquiries appear in the inbox. Your dashboard checks for updates every minute while
          visible. Initial follow-ups are due in 24 hours. All times use India Standard Time.
        </p>
        <h3>{email ? "Email alerts configured" : "Email alerts off"}</h3>
        <p>
          {email
            ? "New website enquiries trigger a private alert to the configured agency inbox."
            : "To turn on new enquiry emails, configure RESEND_API_KEY, EMAIL_FROM and ENQUIRY_NOTIFY_TO in Render."}
        </p>
        {!!alerts.length && (
          <p>
            {accepted} accepted by Resend · {alerts.length - accepted - failed} pending · {failed} failed
          </p>
        )}
      </section>
      <section className="block">
        <h2>
          <ShieldCheck /> Change password
        </h2>
        <p>Other sessions will be signed out. Your current recovery code will still work.</p>
        <AccountForm initial="change" />
      </section>
      <section className="block">
        <h2>
          <KeyRound /> Account recovery
        </h2>
        <p>
          Generate a single-use code and keep it somewhere safe. A new code replaces the previous one and
          signs out other sessions.
        </p>
        <AccountForm initial="generate" />
      </section>
    </div>
  );
}
