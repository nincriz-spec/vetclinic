import { useEffect, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { ClinicInvoiceDoc, ClinicReceiptDoc, docDate, loadClinicInvoice, METHODS, PAY_STATUS, peso } from '../components/ClinicBillingDocs.jsx';
import { supabase } from '../lib/supabase.js';
import { Spinner } from './AccountLayout.jsx';
import { SleepingPet } from '../components/Delights.jsx';

const TONE = { unpaid: 'neutral', partial: 'warn', paid: 'good', overdue: 'bad', void: 'muted' };

/** The client's invoices and what they still owe. */
export function AccountInvoices() {
  const { customerId } = useOutletContext();
  const [rows, setRows] = useState(null);

  useEffect(() => {
    supabase.from('clinic_invoice_balances').select('*').eq('customer_id', customerId)
      .order('issue_date', { ascending: false }).order('number', { ascending: false })
      .then(({ data }) => setRows(data ?? []));
  }, [customerId]);

  if (!rows) return <Spinner />;
  const owed = rows.reduce((t, r) => t + Number(r.balance), 0);

  return (
    <div className="op-page">
      <h1 className="op-title">Invoices and receipts</h1>
      {owed > 0 && <p className="op-note"><strong>Balance to pay: {peso(owed)}</strong>. Pay at the clinic, or use the details printed on your invoice.</p>}
      {rows.length === 0 ? <SleepingPet species="dog" title="No invoices yet">Invoices and receipts from the clinic appear here after each visit.</SleepingPet> : (
        <ul className="op-appts">
          {rows.map((r) => (
            <li key={r.id}>
              <Link to={`/account/invoices/${r.id}`} className="op-appt op-invoice">
                <div className="op-appt-when"><strong>{docDate(r.issue_date)}</strong><span className="mono">{r.number}</span></div>
                <div className="op-appt-main">
                  <div><strong>{peso(r.total)}</strong> <span className={`op-pill ${TONE[r.payment_status]}`}>{PAY_STATUS[r.payment_status]}</span></div>
                  {Number(r.balance) > 0 && <small>{peso(r.balance)} to pay</small>}
                </div>
                <span className="op-link">View ›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One invoice, with its receipts. Each opens as a printable page. */
export function AccountInvoice() {
  const { invoiceId, receiptId } = useParams();
  const [d, setD] = useState(null);
  useEffect(() => { loadClinicInvoice(supabase, invoiceId).then(setD); }, [invoiceId]);

  if (!d) return <Spinner />;
  if (d.error) return <div className="op-page"><h1 className="op-title">Invoice not found</h1><Link to="/account/invoices">Back to invoices</Link></div>;
  const receipt = receiptId ? d.payments.find((p) => p.id === receiptId) : null;
  const paid = d.payments.filter((p) => !p.voided_at);

  return (
    <div className="op-page">
      <div className="op-section-head no-print">
        <Link to={receipt ? `/account/invoices/${d.invoice.id}` : '/account/invoices'} className="op-back">← {receipt ? `Invoice ${d.invoice.number}` : 'Invoices'}</Link>
        <button type="button" className="op-btn op-btn-sm" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      {receipt
        ? <ClinicReceiptDoc clinic={d.clinic} invoice={d.invoice} payment={receipt} balance={d.balance} />
        : <ClinicInvoiceDoc {...d} petName={d.invoice.pets?.name} />}
      {!receipt && paid.length > 0 && (
        <section className="op-section no-print">
          <h2>Receipts</h2>
          <ul className="op-appts">
            {paid.map((p) => (
              <li key={p.id}>
                <Link to={`/account/invoices/${d.invoice.id}/receipts/${p.id}`} className="op-appt op-invoice">
                  <div className="op-appt-when"><strong>{docDate(p.paid_on)}</strong><span className="mono">{p.receipt_number}</span></div>
                  <div className="op-appt-main"><div><strong>{peso(p.amount)}</strong> · {METHODS[p.method]}</div></div>
                  <span className="op-link">Open ›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
