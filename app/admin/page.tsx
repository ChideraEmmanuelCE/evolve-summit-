"use client";

import { useMemo, useState } from "react";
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

  async function exportCsv() {
    setError("");
    try {
      const response = await fetch("/api/admin/export", { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) { const result = await response.json(); throw new Error(result.error || "Export failed."); }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "evolve-summit-attendees.csv";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (e) { setError(e instanceof Error ? e.message : "Export failed."); }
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
    const matchesCheckIn = checkInFilter === "all" || (checkInFilter === "checked" ? Boolean(r.checked_in_at) : !r.checked_in_at);
    return matchesQuery && matchesPayment && matchesTicket && matchesCheckIn;
  }), [data, query, paymentFilter, ticketFilter, checkInFilter]);

  function resetFilters() { setQuery(""); setPaymentFilter("all"); setTicketFilter("all"); setCheckInFilter("all"); }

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
        <div className="admin-toolbar"><div><span className="admin-kicker">LIVE REGISTRATION OVERVIEW</span><h2>Summit snapshot</h2></div><div className="admin-actions"><Link className="admin-refresh" href="/admin/check-in"><ScanLine size={15}/> CHECK-IN</Link><Link className="admin-refresh" href="/admin/applications">APPLICATIONS ↗</Link><button className="admin-refresh" onClick={() => void exportCsv()}><Download size={15}/> EXPORT CSV</button><button className="admin-refresh" onClick={() => void load()} disabled={loading}><RefreshCw size={15}/> REFRESH</button></div></div>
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
          <label className="admin-filter"><span>GATE STATUS</span><select value={checkInFilter} onChange={e => setCheckInFilter(e.target.value)}><option value="all">All attendees</option><option value="checked">Checked in</option><option value="not-checked">Not checked in</option></select></label>
          <button className="admin-filter-reset" onClick={resetFilters}><SlidersHorizontal size={14}/> RESET</button>
        </div>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ATTENDEE</th><th>REFERENCE</th><th>TICKET</th><th>PAYMENT</th><th>CHECK-IN</th><th>REGISTERED</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td><b>{row.full_name}</b><small>{row.email}</small><small>{row.phone}</small></td><td>{row.reference}</td><td><b>{row.ticket_type}</b><small>{money(row.ticket_price_ngn)}</small></td><td><span className={`admin-status ${row.payment_status}`}>{row.payment_status}</span></td><td>{row.checked_in_at ? <span className="admin-status paid">Checked in</span> : "Not checked in"}</td><td>{new Date(row.created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"short",year:"numeric"})}</td></tr>)}</tbody></table>{rows.length===0&&<p className="admin-empty">No attendees match these filters. Try clearing one or more filters.</p>}</div>
        <div className="admin-list-foot"><span>Showing up to 500 most recent registration records.</span><button className="admin-logout" onClick={() => { setData(null); setToken(""); resetFilters(); }}>LOCK DASHBOARD</button></div>
      </>}
    </section>
  </main>;
}
