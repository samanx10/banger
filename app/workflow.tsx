import { useState } from "react";
import {
  CreditCard,
  Users,
  FileText,
  Download,
  Check,
  ChevronRight,
} from "lucide-react";
const stages = [
  [
    "Understand the brief",
    "A freelancer needs to check who owes what and record payments from a phone.",
  ],
  [
    "Plan the design",
    "Put the balance first. Align amounts for easy comparison and use words as well as color for payment status.",
  ],
  [
    "Build the UI",
    "Try marking the sample invoice paid. The balance, status and payment history change together.",
  ],
  [
    "Check the result",
    "Switch to a phone layout. Check that the total stays visible and the payment action still works.",
  ],
];
const views = ["Invoices", "Payments", "Clients"];
export default function Workflow() {
  const [stage, setStage] = useState(0);
  const [view, setView] = useState(0);
  const [paid, setPaid] = useState(false);
  const balance = paid ? "$0.00" : "$87.00";
  return (
    <section id="process">
      <div className="steps">
        <h2>How it works</h2>
        {stages.map(([name, description], i) => (
          <button
            key={name}
            aria-pressed={stage === i}
            onClick={() => {
              setStage(i);
              setView(0);
            }}
          >
            <span>0{i + 1}</span>
            {name}
            {stage === i && <small>{description}</small>}
          </button>
        ))}
      </div>
      <div className={"stage stage" + stage}>
        <div className="invoice" aria-label="Sample finance app">
          <div className="side">
            <strong className="brand">Finance</strong>
            {[FileText, CreditCard, Users].map((Icon, i) => (
              <button
                key={views[i]}
                aria-pressed={view === i}
                onClick={() => setView(i)}
              >
                <Icon size={14} />
                {views[i]}
              </button>
            ))}
          </div>
          <div className="detail">
            <div className="crumb">
              {views[view]}
              <ChevronRight size={12} /> INV-0042 <span>Sample</span>
            </div>
            <div className="paper">
              <div className="topline">
                <div>
                  <strong>{view === 0 ? "Invoice" : views[view]}</strong>
                  INV-0042
                </div>
                {view === 0 && (
                  <>
                    <a
                      download="INV-0042.csv"
                      href={
                        "data:text/csv;charset=utf-8," +
                        encodeURIComponent(
                          "Invoice,Client,Item,Qty,Amount (USD),Status\nINV-0042,Acme Co.,Pro plan,1,49," +
                            (paid ? "Paid" : "Open") +
                            "\nINV-0042,Acme Co.,Additional seat,2,38," +
                            (paid ? "Paid" : "Open"),
                        )
                      }
                    >
                      <Download size={13} />
                      Download
                    </a>
                    <button onClick={() => setPaid(!paid)}>
                      <Check size={13} />
                      {paid ? "Undo payment" : "Mark paid"}
                    </button>
                  </>
                )}
              </div>
              <div className="bill">
                <div>
                  {view === 2 ? "Client" : "Bill to"}
                  <b>Acme Co.</b>billing@acme.example
                </div>
                <div aria-live="polite">
                  Balance <b>{balance}</b>
                  <span>{paid ? "Paid" : "Open"}</span>
                </div>
              </div>
              {view === 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Qty</th>
                      <th>Unit price</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Pro plan (monthly)</td>
                      <td>1</td>
                      <td>$49.00</td>
                      <td>$49.00</td>
                    </tr>
                    <tr>
                      <td>Additional seat</td>
                      <td>2</td>
                      <td>$19.00</td>
                      <td>$38.00</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr>
                      <th colSpan={3}>Invoice total</th>
                      <th>$87.00</th>
                    </tr>
                  </tfoot>
                </table>
              ) : (
                <p>
                  {view === 1
                    ? paid
                      ? "Payment received · $87.00"
                      : "No payments recorded."
                    : paid
                      ? "1 invoice · Paid in full"
                      : "1 invoice · $87.00 outstanding"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
