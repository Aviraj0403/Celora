import React, { useEffect, useState } from "react";
import { Undo2 } from "lucide-react";
import Axios from "../../utils/Axios";

const REASONS = ["Damaged or leaking", "Wrong item received", "Not as described", "Skin reaction or allergy", "Changed my mind", "Other"];

const STATUS_TEXT = {
  Pending: "We have your request and will review it shortly.",
  Approved: "Approved. Send the item back as our team advises; your refund follows once it reaches us.",
  Rejected: "We could not accept this return.",
  Completed: "Your refund has been issued.",
};

/** Return request for a delivered order. Renders nothing when the store has returns switched off or the order is not delivered. */
export default function ReturnRequestCard({ orderId, orderStatus }) {
  const [requests, setRequests] = useState(null);
  const [windowDays, setWindowDays] = useState(7);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await Axios.get(`/orders/${orderId}/return`);
      setRequests(res.data.returns || []);
      if (res.data.windowDays) setWindowDays(res.data.windowDays);
    } catch {
      setRequests(false); // module off or not available: show nothing
    }
  };

  useEffect(() => {
    if (orderStatus === "Delivered" || orderStatus === "Returned") load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, orderStatus]);

  if (requests === null || requests === false) return null;
  const latest = requests[0];
  const openRequest = requests.find((r) => r.status === "Pending" || r.status === "Approved");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await Axios.post(`/orders/${orderId}/return`, { reason: note.trim() ? `${reason}: ${note.trim()}` : reason });
      setOpen(false);
      setNote("");
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || "We could not send your request. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 sm:p-5" aria-label="Returns">
      <div className="flex items-start gap-3">
        <Undo2 size={18} className="mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-brand-text">Returns</h2>
          {latest ? (
            <p className="mt-1 text-sm text-text-secondary">
              <span className="font-medium text-brand-text">{latest.status}.</span> {STATUS_TEXT[latest.status]}
              {latest.status === "Rejected" && latest.adminNotes ? ` ${latest.adminNotes}` : ""}
              {latest.status === "Completed" && latest.refundAmount ? ` ₹${latest.refundAmount} sent to your ${String(latest.refundMethod || "").toLowerCase()}.` : ""}
            </p>
          ) : (
            <p className="mt-1 text-sm text-text-secondary">Not happy with it? You can ask for a return within {windowDays} days of delivery.</p>
          )}

          {!openRequest && !open && latest?.status !== "Completed" && (
            <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex min-h-10 items-center rounded-lg border border-border px-4 text-xs font-semibold text-brand-text transition-colors hover:border-primary-300 hover:text-primary-600">
              {latest ? "Request again" : "Request a return"}
            </button>
          )}

          {open && (
            <form onSubmit={submit} className="mt-4 space-y-3">
              <label className="block text-xs font-medium text-text-secondary" htmlFor="return-reason">Reason</label>
              <select id="return-reason" value={reason} onChange={(e) => setReason(e.target.value)} className="h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-brand-text">
                {REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
              <label className="block text-xs font-medium text-text-secondary" htmlFor="return-note">Anything we should know (optional)</label>
              <textarea id="return-note" rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-brand-text" />
              {error && <p role="alert" className="text-xs font-medium text-danger-text">{error}</p>}
              <div className="flex gap-2">
                <button type="submit" disabled={busy} className="celora-btn-primary px-5 text-xs uppercase tracking-wider">{busy ? "Sending..." : "Send request"}</button>
                <button type="button" onClick={() => setOpen(false)} className="min-h-10 rounded-lg px-4 text-xs font-medium text-text-secondary hover:text-brand-text">Cancel</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
