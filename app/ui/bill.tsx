import { Download } from "lucide-react";
import { type Bill, amount, billNumber, state, total } from "../lib/billing";
import { stamp } from "../lib/crm";

export function Status({ bill }: { bill: Bill }) {
  const status = state(bill);
  return (
    <span className="bill-status" data-status={status}>
      {status}
    </span>
  );
}

export function DocumentView({ bill, admin = false }: { bill: Bill; admin?: boolean }) {
  return (
    <section className="bill-view">
      <div className="bill-line">
        <b>{billNumber(bill)}</b>
        <Status bill={bill} />
      </div>
      <h3>{bill.title}</h3>
      <p>
        {bill.issuedAt && "Issued " + stamp(bill.issuedAt) + " · "}
        {bill.kind === "Quote" ? "Valid until " : "Due "}
        {stamp(bill.dueDate)}
      </p>
      {bill.paidAt && <p>Paid on {stamp(bill.paidAt)}</p>}
      {bill.decidedAt && (
        <p>
          {bill.status} on {stamp(bill.decidedAt)}
        </p>
      )}
      <div className="bill-items">
        {bill.items.map((item, i) => (
          <div key={i} className="bill-line">
            <div>
              <b>{item.description}</b>
              <small>
                {item.quantity} × {amount(item.rate)}
              </small>
            </div>
            <b>{amount(item.quantity * item.rate)}</b>
          </div>
        ))}
        <div className="bill-line bill-total">
          <b>Total</b>
          <strong>{amount(total(bill.items))}</strong>
        </div>
      </div>
      {bill.notes && <p className="bill-notes">{bill.notes}</p>}
      <a
        className="crm-btn"
        href={"/api/" + (admin ? "billing" : "portal") + "/" + bill.id + "/pdf"}
        download
      >
        <Download /> Download PDF
      </a>
    </section>
  );
}
