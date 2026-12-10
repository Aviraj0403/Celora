import React, { useState } from "react";
import { Check, Lock, Pencil } from "lucide-react";
import Axios from "../utils/Axios";
import { useAuth } from "../context/AuthContext";
import NotificationSetting from "../growth/push/NotificationSetting";

const prettyPhone = (p) => {
  const d = String(p || "").replace(/\D/g, "");
  if (d.length < 10) return p || "";
  const last = d.slice(-10);
  const cc = d.length > 10 ? `+${d.slice(0, d.length - 10)} ` : "+91 ";
  return `${cc}${last.slice(0, 5)} ${last.slice(5)}`;
};

// "My details": name and email are editable; the mobile number is the login identity so it is shown locked.
export default function Details() {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const hasEmail = !!user?.email;

  const startEdit = () => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setError("");
    setSaved(false);
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) { setError("Enter your name (at least 2 letters)."); return; }
    setBusy(true);
    setError("");
    try {
      const body = { name: trimmed };
      if (!hasEmail && email.trim()) body.email = email.trim();
      const res = await Axios.patch("/users/me", body);
      updateProfile?.(res.data?.data || {});
      setEditing(false);
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || "We could not save your details. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const Row = ({ label, children, hint }) => (
    <div className="grid gap-1 border-b border-border py-4 last:border-0 sm:grid-cols-[180px_1fr] sm:items-center sm:gap-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">{label}</p>
      <div className="min-w-0">
        {children}
        {hint && <p className="mt-1 text-[11px] text-text-muted">{hint}</p>}
      </div>
    </div>
  );

  return (
    <section aria-labelledby="details-h">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <h2 id="details-h" className="font-serif text-2xl font-medium text-brand-text">My details</h2>
          <p className="mt-0.5 text-xs text-text-muted">The information on your account.</p>
        </div>
        {!editing && (
          <button type="button" onClick={startEdit} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border-strong px-3.5 text-xs font-semibold text-brand-text transition hover:border-primary-400 hover:text-primary-700">
            <Pencil size={14} aria-hidden="true" /> Edit
          </button>
        )}
      </div>

      {saved && !editing && (
        <p role="status" className="mb-4 flex items-center gap-2 rounded-xl border border-success-border bg-success-bg px-4 py-3 text-sm font-medium text-success-text">
          <Check size={16} aria-hidden="true" /> Your details are saved.
        </p>
      )}

      <form onSubmit={save} className="celora-card px-5 sm:px-6" noValidate>
        <Row label="Name">
          {editing ? (
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="name" aria-label="Name" className="celora-input text-sm" />
          ) : (
            <p className="text-sm font-medium text-brand-text">{user?.name || <span className="text-text-muted">Not added yet</span>}</p>
          )}
        </Row>

        <Row label="Mobile number" hint={user?.phoneNumber ? "This is your login number, so it cannot be edited here." : undefined}>
          {user?.phoneNumber ? (
            <p className="flex items-center gap-2 text-sm font-medium tabular-nums text-brand-text">
              {prettyPhone(user.phoneNumber)} <Lock size={13} className="text-text-muted" aria-label="Locked" />
            </p>
          ) : (
            <p className="text-sm text-text-muted">No mobile number on this account. Sign in with your mobile number to link one.</p>
          )}
        </Row>

        <Row label="Email" hint={hasEmail ? "Your email is part of your login. Contact support to change it." : editing ? "Optional. Used for order receipts." : undefined}>
          {editing && !hasEmail ? (
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-label="Email" placeholder="you@example.com" className="celora-input text-sm" />
          ) : (
            <p className="flex items-center gap-2 break-all text-sm font-medium text-brand-text">
              {user?.email || <span className="font-normal text-text-muted">Not added yet</span>}
              {hasEmail && <Lock size={13} className="shrink-0 text-text-muted" aria-label="Locked" />}
            </p>
          )}
        </Row>

        {error && <p role="alert" className="mb-4 rounded-xl border border-danger-border bg-danger-bg px-4 py-3 text-sm text-danger-text">{error}</p>}

        {editing && (
          <div className="flex gap-2 border-t border-border py-4">
            <button type="submit" disabled={busy} className="celora-btn-primary px-6 py-2.5 text-xs uppercase tracking-wider disabled:opacity-60">
              {busy ? "Saving…" : "Save changes"}
            </button>
            <button type="button" onClick={() => setEditing(false)} disabled={busy} className="min-h-10 rounded-lg px-4 text-xs font-semibold text-text-secondary hover:text-brand-text">
              Cancel
            </button>
          </div>
        )}
      </form>
      <NotificationSetting />
    </section>
  );
}
