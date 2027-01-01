import { useState } from "react";
import { ChevronRight, Copy, KeyRound, Link2 } from "lucide-react";
import { type AccessRequest, type Lead, serviceName, stamp } from "../lib/crm";
import { Dropdown } from "../ui/dropdown";
import { Drawer } from "./lead";
import { request } from "./client";

export function CopyLink({ link }: { link: string }) {
  const [notice, setNotice] = useState("");
  return (
    <>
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
          <Copy /> Copy
        </button>
      </div>
      {notice && <p role="status">{notice}</p>}
    </>
  );
}

type Props = {
  requests: AccessRequest[];
  leads: Lead[];
  reviewed: (id: string) => void;
};

export function PortalRequests({ requests, leads, reviewed }: Props) {
  const [item, select] = useState<AccessRequest>();
  const [notice, setNotice] = useState("");
  return (
    <section className="block billing-list">
      <h2>
        <KeyRound /> Pending requests ({requests.length})
      </h2>
      {notice && (
        <p role="status" className="crm-notice">
          {notice}
        </p>
      )}
      <div className="results">
        {!requests.length && (
          <p>No pending requests. New requests from the client portal will appear here.</p>
        )}
        {requests.map((r) => (
          <button
            key={r.id}
            onClick={() => {
              select(r);
              setNotice("");
            }}
          >
            <span>
              <strong>{r.name}</strong>
              <small>
                {r.email}
                {r.project && " · " + r.project}
              </small>
              <small>{stamp(r.createdAt, true)} IST</small>
            </span>
            <b>Review</b>
            <ChevronRight />
          </button>
        ))}
      </div>
      {item && (
        <Review
          item={item}
          matches={leads.filter((lead) => lead.email.trim().toLowerCase() === item.email)}
          close={() => select(undefined)}
          done={(approved) => {
            reviewed(item.id);
            setNotice(
              approved ? "Access approved. Manage or revoke the link in Billing." : "Request declined.",
            );
          }}
        />
      )}
    </section>
  );
}

function Review({
  item,
  matches,
  close,
  done,
}: {
  item: AccessRequest;
  matches: Lead[];
  close: () => void;
  done: (approved: boolean) => void;
}) {
  const [id, choose] = useState(matches.length === 1 ? matches[0].id : "");
  const lead = matches.find((l) => l.id === id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  async function decide(action: "approve" | "decline") {
    const approve = action === "approve";
    if (busy || (approve && !lead)) return;
    if (
      !window.confirm(
        approve
          ? "Have you verified this client and project? Approving creates a private 30-day link and replaces any active link for this enquiry."
          : "Decline this request? Existing portal access will stay unchanged.",
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      const result = await request<{ link?: string }>("/api/billing/access", "POST", {
        action,
        requestId: item.id,
        enquiryId: lead?.id,
      });
      if (result.link) setLink(result.link);
      else close();
      done(approve);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Drawer title={link ? "Access approved" : "Review portal request"} onClose={() => !busy && close()}>
      <div className="lead-form">
        {link ? (
          <>
            <p>Copy this private link before closing. It expires in 30 days and is shown only once.</p>
            <CopyLink link={link} />
            <p>
              Share it privately with the verified contact at <strong>{item.email}</strong>. No email was
              sent.
            </p>
            <button className="crm-btn primary" onClick={close}>
              Done
            </button>
          </>
        ) : (
          <>
            <section className="access-box">
              <h3>{item.name}</h3>
              <p>{item.email}</p>
              {item.project && <p>{item.project}</p>}
              <small>Requested {stamp(item.createdAt, true)} IST</small>
            </section>
            {matches.length ? (
              <>
                <Dropdown
                  label="Matching enquiry"
                  placeholder="Choose the correct project"
                  value={id}
                  disabled={busy}
                  onChange={choose}
                  options={matches.map((l) => ({
                    value: l.id,
                    label: [
                      l.businessName || l.name,
                      l.projectName || serviceName(l.serviceRequested),
                      l.reference.slice(-8),
                    ].join(" · "),
                  }))}
                />
                {lead && (
                  <p>
                    On file · {lead.name} · {lead.email} · {stamp(lead.createdAt)}
                  </p>
                )}
                <p>
                  Verify the requester using contact details already on file. The link gives access to this
                  project, published documents and quote decisions.
                </p>
              </>
            ) : (
              <p>
                No enquiry matches this email. Verify the contact and ask them to use the email from their
                enquiry.
              </p>
            )}
            {error && (
              <p className="crm-error" role="alert">
                {error}
              </p>
            )}
            <div className="bill-actions">
              <button className="crm-btn primary" disabled={busy || !lead} onClick={() => decide("approve")}>
                <Link2 /> Approve and create link
              </button>
              <button className="crm-btn" disabled={busy} onClick={() => decide("decline")}>
                Decline
              </button>
            </div>
          </>
        )}
      </div>
    </Drawer>
  );
}
