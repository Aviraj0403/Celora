import React, { useCallback, useEffect, useState } from "react";
import { Bell, X } from "lucide-react";
import Axios from "../../utils/Axios";
import { useAuth } from "../../context/AuthContext";

/**
 * Push-notification opt-in (slot layout.top, only mounted when the webPush add-on is ON for the store).
 *  - Never asks on first paint: a soft card appears after the shopper has browsed a bit (value moment), once per 14 days.
 *  - The browser permission dialog only opens after the shopper taps "Turn on".
 *  - Already-subscribed browsers are silently re-synced (attaches the login so order updates reach the right person).
 *  - ?pc=<campaign> on landing = a notification click; it is reported once and removed from the URL.
 */
const DISMISS_KEY = "celora_push_dismissed";
const DISMISS_MS = 14 * 24 * 3600 * 1000;
const VIEWS_KEY = "celora_push_views";

const supported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const b64ToBytes = (s) => {
  const pad = "=".repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
};

async function register() {
  const reg = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  return reg;
}

async function subscribeBrowser(reg) {
  const { data } = await Axios.get("/push/public-key", { timeout: 8000 });
  if (!data?.publicKey) throw new Error("no key");
  const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(data.publicKey) }));
  await Axios.post("/push/subscribe", { subscription: sub.toJSON() }, { timeout: 8000 });
  return sub;
}

export default function PushPrompt() {
  const { user } = useAuth() || {};
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  // report a notification click, then clean the URL
  useEffect(() => {
    try {
      const u = new URL(window.location.href);
      const c = u.searchParams.get("pc");
      if (c) {
        Axios.post("/push/click", { c }, { timeout: 5000 }).catch(() => {});
        u.searchParams.delete("pc");
        window.history.replaceState(null, "", u.pathname + (u.search || "") + u.hash);
      }
    } catch { /* ignore */ }
  }, []);

  // already allowed: keep the subscription fresh (and tied to the login)
  useEffect(() => {
    if (!supported() || Notification.permission !== "granted") return;
    register().then(subscribeBrowser).catch(() => {});
  }, [user?.id, user?._id]);

  // count page views in this tab; show the soft card after the 2nd view + a few seconds
  useEffect(() => {
    if (!supported() || Notification.permission !== "default") return undefined;
    try {
      if (Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_MS) return undefined;
      const n = Number(sessionStorage.getItem(VIEWS_KEY) || 0) + 1;
      sessionStorage.setItem(VIEWS_KEY, String(n));
      if (n < 2) return undefined;
    } catch { return undefined; }
    const t = setTimeout(() => setShow(true), 6000);
    return () => clearTimeout(t);
  }, []);

  const dismiss = useCallback(() => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setShow(false);
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") { const reg = await register(); await subscribeBrowser(reg); }
    } catch { /* blocked or offline: nothing else to do */ }
    setBusy(false);
    dismiss();
  };

  if (!show) return null;
  return (
    <div role="dialog" aria-label="Notifications" className="fixed inset-x-3 bottom-20 z-[85] mx-auto max-w-sm rounded-2xl border border-primary-100 bg-white p-4 shadow-xl sm:inset-x-auto sm:bottom-6 sm:left-6 sm:mx-0">
      <button type="button" onClick={dismiss} aria-label="Close" className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full text-text-muted hover:bg-primary-50">
        <X size={16} />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700"><Bell size={18} /></span>
        <div>
          <p className="text-sm font-semibold text-surface-plum">Get order updates & new drops</p>
          <p className="mt-0.5 text-xs text-text-muted">Only the useful stuff: your order status and new arrivals. Turn off any time.</p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={enable} disabled={busy} className="celora-btn-primary flex-1 !py-2 text-sm">{busy ? "Please wait…" : "Turn on"}</button>
        <button type="button" onClick={dismiss} className="flex-1 rounded-xl border border-primary-100 px-3 py-2 text-sm text-text-muted hover:bg-primary-50">Not now</button>
      </div>
    </div>
  );
}
