import { useState } from "react";
import { GripVertical, CalendarDays } from "lucide-react";
import { type Lead, money, projects, serviceName, stages, stamp } from "../lib/crm";
import { request } from "./client";

type Props = { leads: Lead[]; delivery: boolean; open: (id: string) => void; saved: (lead: Lead) => void };
export function Board({ leads, delivery, open, saved }: Props) {
  const lanes = delivery ? projects : stages;
  const [drag, setDrag] = useState<Lead>();
  const [highlight, hover] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const stage = (l: Lead) => (delivery ? l.projectStage || projects[0] : l.status);
  async function move(l: Lead, to: string) {
    if (busy || to === stage(l)) return;
    setBusy(l.id);
    setError("");
    setNotice("");
    try {
      const { enquiry } = await request<{ enquiry: Lead }>("/api/enquiry/" + l.id, "PATCH", {
        updatedAt: l.updatedAt,
        [delivery ? "projectStage" : "status"]: to,
      });
      saved(enquiry);
      setNotice(((delivery && l.projectName) || l.name) + " moved to " + to);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  return (
    <div>
      {error && (
        <p className="crm-error" role="alert">
          {error}
        </p>
      )}
      <span className="sr-only" role="status">
        {notice}
      </span>
      <div
        className="board"
        aria-label={delivery ? "Project board" : "Sales pipeline"}
        tabIndex={0}
        onDragOver={(e) => {
          if (!drag) return;
          const rect = e.currentTarget.getBoundingClientRect();
          if (e.clientX < rect.left + 55) e.currentTarget.scrollLeft -= 34;
          if (e.clientX > rect.right - 55) e.currentTarget.scrollLeft += 34;
        }}
      >
        {lanes.map((name, i) => {
          const rows = leads.filter((l) => stage(l) === name);
          const sum = rows.reduce((x, l) => x + (l.dealValue ?? 0), 0);
          return (
            <section
              key={name}
              className={highlight === name ? "drop-target" : ""}
              onDragOver={(e) => {
                if (drag) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  hover(name);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (drag) void move(drag, name);
                hover("");
                setDrag(undefined);
              }}
            >
              <h2>
                <i
                  style={{
                    background: ["#5194ee", "#ad82ee", "#e8a338", "#27a898", "#ec8658", "#29ac75", "#dc6874"][
                      i
                    ],
                  }}
                />
                {name}
                <span>{rows.length}</span>
              </h2>
              <p>{money(sum)} · Deal value</p>
              {!rows.length && <div className="empty-lane">{delivery ? "No projects" : "No leads"}</div>}
              {rows.map((l) => {
                const date = delivery ? l.targetDate : l.followUpAt;
                const title = delivery
                  ? l.projectName || serviceName(l.serviceRequested)
                  : l.businessName || l.name;
                return (
                  <article
                    key={l.id}
                    className="block"
                    draggable={!busy}
                    aria-busy={busy === l.id}
                    onDragStart={(e) => {
                      setDrag(l);
                      e.dataTransfer.setData("text/plain", l.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => {
                      setDrag(undefined);
                      hover("");
                    }}
                  >
                    <button onClick={() => open(l.id)}>
                      <GripVertical />
                      <strong>{title}</strong>
                      <small>{delivery ? l.businessName || l.name : serviceName(l.serviceRequested)}</small>
                      {l.dealValue != null && <b>{money(l.dealValue)}</b>}
                      {date && (
                        <small>
                          <CalendarDays />
                          {stamp(date, !delivery)}
                        </small>
                      )}
                    </button>
                    <select
                      aria-label={"Move " + title}
                      value={name}
                      disabled={!!busy}
                      onChange={(e) => void move(l, e.target.value)}
                    >
                      {lanes.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </article>
                );
              })}
            </section>
          );
        })}
      </div>
    </div>
  );
}
