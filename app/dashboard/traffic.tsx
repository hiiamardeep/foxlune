import { Dropdown } from "../ui/dropdown";
import { useEffect, useState } from "react";
import { ChartNoAxesCombined, Globe } from "lucide-react";
import { ist, type Lead } from "../lib/crm";
import { request } from "./client";

type Totals = { views: number; quoteClicks: number };
type Data = { today: string; rows: ({ day: string; path: string } & Totals)[] };

export function Traffic({ leads, now }: { leads: Lead[]; now: number }) {
  const [range, setRange] = useState(7);
  const [data, setData] = useState<Data>();
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    request<Data>("/api/traffic")
      .then((result) => {
        if (active) {
          setData(result);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [now]);
  if (error) return <p role="alert">Traffic data is unavailable. We’ll retry on the next refresh.</p>;
  if (!data) return <p role="status">Loading website activity…</p>;
  const dates = Array.from({ length: range }, (_, index) =>
    new Date(Date.parse(data.today) - (range - index - 1) * 86400000).toISOString().slice(0, 10),
  );
  const days = new Map(dates.map((date) => [date, 0]));
  const pages = new Map<string, Totals>();
  let views = 0,
    clicks = 0;
  for (const row of data.rows) {
    if (!days.has(row.day)) continue;
    views += row.views;
    clicks += row.quoteClicks;
    days.set(row.day, days.get(row.day)! + row.views);
    const totals = pages.get(row.path) ?? { views: 0, quoteClicks: 0 };
    totals.views += row.views;
    totals.quoteClicks += row.quoteClicks;
    pages.set(row.path, totals);
  }
  const enquiries = leads.filter(
    (l) => l.source === "website" && days.has(ist(l.createdAt).slice(0, 10)),
  ).length;
  const peak = Math.max(1, ...days.values());
  const label = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", { month: "short", day: "numeric", timeZone: "UTC" });
  return (
    <>
      <div className="traffic-head">
        <h2>
          <Globe /> Website activity
        </h2>
        <Dropdown
          label="Website activity period"
          hideLabel
          value={String(range)}
          onChange={(next) => setRange(Number(next))}
          options={[
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
          ]}
        />
      </div>
      <div className="insights">
        <section className="block">
          <div className="traffic-counts">
            {[
              ["Page views", views],
              ["Quote clicks", clicks],
              ["Web enquiries", enquiries],
            ].map(([title, count]) => (
              <div key={title}>
                <small>{title}</small>
                <strong>{count.toLocaleString("en-IN")}</strong>
              </div>
            ))}
          </div>
          <div className="traffic-chart" aria-label="Page views by day" role="list">
            {dates.map((date) => {
              const n = days.get(date)!;
              const details = label(date) + " · " + n + " views";
              return (
                <div role="listitem" key={date} title={details} aria-label={details}>
                  <i
                    style={{
                      height: Math.max(2, (84 * n) / peak) + "%",
                      background: n ? "var(--accent)" : "var(--edge)",
                    }}
                  />
                  {n > 0 && (range === 7 || n === peak) && <small>{n}</small>}
                </div>
              );
            })}
          </div>
          <div className="traffic-axis">
            <small>{label(dates[0])}</small>
            <small>Page views</small>
            <small>{label(data.today)}</small>
          </div>
        </section>
        <section className="block">
          <h2>
            <ChartNoAxesCombined /> Top pages
          </h2>
          <div className="report-row traffic-page">
            <span>Page</span>
            <span>Views</span>
            <span>Quote clicks</span>
          </div>
          {Array.from(pages)
            .sort((a, b) => b[1].views - a[1].views || b[1].quoteClicks - a[1].quoteClicks)
            .slice(0, 5)
            .map(([path, totals]) => (
              <div className="report-row traffic-page" key={path}>
                <b>{path === "/" ? "Home" : path}</b>
                <span>{totals.views}</span>
                <span>{totals.quoteClicks}</span>
              </div>
            ))}
          {!pages.size && <p>No page activity recorded yet.</p>}
        </section>
      </div>
      <p className="hint">
        Includes today in India. Views include repeat visits. Quote clicks count links to the contact form.
        Web enquiries count saved submissions, even when analytics is off.
      </p>
    </>
  );
}
