"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Users, CreditCard, CheckCircle2, Wallet, Search, LockKeyhole, Download, ScanLine, SlidersHorizontal } from "lucide-react";

type Registration = {
  id: string; reference: string; full_name: string; email: string; phone: string;
  ticket_type: string; ticket_price_ngn: number; status: string; payment_status: string;
  checked_in_at: string | null; created_at: string;
};
type Payload = {
  registrations: Registration[];
  summary: { total: number; paid: number; pending: number; checkedIn: number; revenueNgn: number };
};
const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

export default function AdminPage() {
  const [token, setToken] = useState("");
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [ticketFilter, setTicketFilter] = useState("all");
  const [checkInFilter, setCheckInFilter] = useState("all");
  const [registrationFilter, setRegistrationFilter] = useState("all");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [resending, setResending] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");

  function exportCsv() {
    const columns: Array<keyof Registration> = ["reference", "full_name", "email", "phone", "ticket_type", "ticket_price_ngn", "status", "payment_status", "checked_in_at", "created_at"];
    const quote = (value: unknown) => { const raw=String(value??""); const safe=/^[\t\r ]*[=+@-]/.test(raw)?"'"+raw:raw; return '"' + safe.replace(/"/g,'""') + '"'; };
    const csv = [columns.join(","), ...rows.map(row => columns.map(column => quote(row[column])).join(","))].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "evolve-summit-attendees-filtered.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }
  async function updateAttendee(id: string, payload: Record<string, string>) {
    setError("");
    try {
      const response = await fetch("/api/admin/registrations", { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ id, ...payload }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Attendee update failed.");
      await load();
      setEditing(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Attendee update failed."); }
  }
  function beginEdit(row: Registration) {
    setEditing(row.id); setEditName(row.full_name); setEditEmail(row.email); setEditPhone(row.phone);
  }
  async function resendAcknowledgement(id: string) {
    setResending(id); setActionMessage(""); setError("");
    try {
      const response = await fetch("/api/admin/registrations/resend", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Acknowledgement could not be sent.");
      setActionMessage(result.message || "Acknowledgement sent.");
    } catch (e) { setError(e instanceof Error ? e.message : "Acknowledgement could not be sent."); }
    finally { setResending(null); }
  }

  async function cancelRegistration(id: string) {
    if (!window.confirm("Cancel this unpaid registration? This cannot be undone from this dashboard.")) return;
    await updateAttendee(id, { action: "cancel" });
  }

  async function load() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/registrations", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load attendee records.");
      setData(result);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); setData(null); }
    finally { setLoading(false); }
  }

  const rows = useMemo(() => (data?.registrations || []).filter(r => {
    const matchesQuery = [r.full_name, r.email, r.reference, r.phone].join(" ").toLowerCase().includes(query.trim().toLowerCase());
    const matchesPayment = paymentFilter === "all" || r.payment_status === paymentFilter;
    const matchesTicket = ticketFilter === "all" || r.ticket_type === ticketFilter;
    const matchesRegistration = registrationFilter === "all" || r.status === registrationFilter;
    const matchesCheckIn = checkInFilter === "all" || (checkInFilter === "checked" ? Boolean(r.checked_in_at) : !r.checked_in_at);
    return matchesQuery && matchesPayment && matchesTicket && matchesCheckIn && matchesRegistration;
  }), [data, query, paymentFilter, ticketFilter, checkInFilter, registrationFilter]);

  function resetFilters() { setQuery(""); setPaymentFilter("all"); setTicketFilter("all"); setCheckInFilter("all"); setRegistrationFilter("all"); }

  return <main className="admin-page">
    <header className="admin-top"><Link href="/" className="admin-back"><ArrowLeft size={15}/> EVOLVE SUMMIT</Link><span>OPERATIONS / 2027</span></header>
    <section className="admin-shell">
      <div className="admin-heading"><div><span className="admin-kicker">PRIVATE ORGANISER AREA</span><h1>Attendee<br/><em>operations.</em></h1><p>Registration records, payment status and event check-in overview.</p></div><div className="admin-lock"><LockKeyhole size={22}/><span>RESTRICTED ACCESS</span></div></div>
      {!data ? <form className="admin-login" onSubmit={e => { e.preventDefault(); void load(); }}>
        <span className="admin-kicker">ADMIN ACCESS</span><h2>Sign in to operations.</h2><p>Enter the private dashboard token configured by the site administrator.</p>
        <label>ADMIN ACCESS TOKEN<input type="password" autoComplete="current-password" value={token} onChange={e => setToken(e.target.value)} placeholder="Enter access token" required/></label>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <button className="admin-action" disabled={loading || !token.trim()}>{loading ? "VERIFYING…" : "OPEN DASHBOARD"}</button>
      </form> : <>
        <div className="admin-toolbar"><div><span className="admin-kicker">LIVE REGISTRATION OVERVIEW</span><h2>Summit snapshot</h2></div><div className="admin-actions"><Link className="admin-refresh" href="/admin/check-in"><ScanLine size={15}/> CHECK-IN</Link><Link className="admin-refresh" href="/admin/applications">APPLICATIONS ↗</Link><Link className="admin-refresh" href="/admin/reports">REPORTS ↗</Link><Link className="admin-refresh" href="/admin/activity">AUDIT LOG ↗</Link><Link className="admin-refresh" href="/admin/incidents">INCIDENT DESK ↗</Link><Link className="admin-refresh" href="/admin/programme">PROGRAMME SCHEDULER ↗</Link><Link className="admin-refresh" href="/admin/speaker-ops">SPEAKER & STAGE OPS ↗</Link><Link className="admin-refresh" href="/admin/event-day">EVENT-DAY CONTROL ROOM ↗</Link><Link className="admin-refresh" href="/admin/readiness">READINESS ↗</Link><button className="admin-refresh" onClick={() => void exportCsv()}><Download size={15}/> EXPORT CSV</button><button className="admin-refresh" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> REFRESH</button></div></div>
        {actionMessage && <p className="admin-success" role="status">{actionMessage}</p>}
        <div className="admin-stats">
          <article><Users/><small>TOTAL REGISTRATIONS</small><b>{data.summary.total}</b></article>
          <article><CreditCard/><small>PAID TICKETS</small><b>{data.summary.paid}</b></article>
          <article><RefreshCw/><small>AWAITING PAYMENT</small><b>{data.summary.pending}</b></article>
          <article><CheckCircle2/><small>CHECKED IN</small><b>{data.summary.checkedIn}</b></article>
          <article className="admin-revenue"><Wallet/><small>CONFIRMED REVENUE</small><b>{money(data.summary.revenueNgn)}</b></article>
        </div>
        <div className="admin-list-head"><div><span className="admin-kicker">ATTENDEE DIRECTORY</span><h2>Registrations <small>{rows.length} shown / {data.registrations.length} total</small></h2></div></div>
        <div className="admin-filter-panel">
          <label className="admin-search"><Search size={15}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search name, email, phone or reference"/></label>
          <label className="admin-filter"><span>PAYMENT</span><select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}><option value="all">All payment states</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option></select></label>
          <label className="admin-filter"><span>TICKET</span><select value={ticketFilter} onChange={e => setTicketFilter(e.target.value)}><option value="all">All ticket types</option><option value="explorer">Explorer</option><option value="creator">Creator</option><option value="executive">Executive</option></select></label>
          <label className="admin-filter"><span>REGISTRATION</span><select value={registrationFilter} onChange={e => setRegistrationFilter(e.target.value)}><option value="all">All registration states</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option><option value="refunded">Refunded</option></select></label>
          <label className="admin-filter"><span>GATE STATUS</span><select value={checkInFilter} onChange={e => setCheckInFilter(e.target.value)}><option value="all">All attendees</option><option value="checked">Checked in</option><option value="not-checked">Not checked in</option></select></label>
          <button className="admin-filter-reset" onClick={resetFilters}><SlidersHorizontal size={14}/> RESET</button>
        </div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ATTENDEE</th><th>REFERENCE</th><th>TICKET</th><th>PAYMENT</th><th>STATUS</th><th>CHECK-IN</th><th>REGISTERED</th><th>ACTIONS</th></tr></thead><tbody>{rows.map(row=><Fragment key={row.id}><tr><td><b>{row.full_name}</b><small>{row.email}</small><small>{row.phone}</small></td><td>{row.reference}</td><td><b>{row.ticket_type}</b><small>{money(row.ticket_price_ngn)}</small></td><td><span className={`admin-status ${row.payment_status}`}>{row.payment_status}</span></td><td><span className={`admin-status ${row.status}`}>{row.status}</span></td><td>{row.checked_in_at ? <span className="admin-status paid">Checked in</span> : "Not checked in"}</td><td>{new Date(row.created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"short",year:"numeric"})}</td><td><div className="admin-row-actions"><button type="button" onClick={() => beginEdit(row)}>EDIT</button><button type="button" disabled={resending === row.id} onClick={() => void resendAcknowledgement(row.id)}>{resending === row.id ? "SENDING…" : "RESEND ACK"}</button>{row.status === "pending" && row.payment_status !== "paid" && !row.checked_in_at && <button type="button" className="admin-cancel-action" onClick={() => void cancelRegistration(row.id)}>CANCEL</button>}</div></td></tr>{editing === row.id && <tr className="admin-edit-row"><td colSpan={8}><form className="admin-inline-edit" onSubmit={e => { e.preventDefault(); void updateAttendee(row.id, { action: "update", full_name: editName, email: editEmail, phone: editPhone }); }}><label>FULL NAME<input value={editName} onChange={e => setEditName(e.target.value)} required minLength={2}/></label><label>EMAIL ADDRESS<input type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} required/></label><label>PHONE NUMBER<input value={editPhone} onChange={e => setEditPhone(e.target.value)} required/></label><div><button className="admin-save-edit">SAVE CHANGES</button><button type="button" className="admin-cancel-edit" onClick={() => setEditing(null)}>CLOSE</button></div></form></td></tr>}</Fragment>)}</tbody></table>{rows.length===0&&<p className="admin-empty">No attendees match these filters. Try clearing one or more filters.</p>}</div>
        <div className="admin-list-foot"><span>Showing up to 500 most recent registration records.</span><button className="admin-logout" onClick={() => { setData(null); setToken(""); resetFilters(); }}>LOCK DASHBOARD</button></div>
      </>}
    </section>
  </main>;
}
