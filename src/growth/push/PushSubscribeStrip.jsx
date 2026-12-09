import React, { useEffect, useState } from "react";
import { BellRing, Check } from "lucide-react";
import { pushSupported, registerWorker, subscribeBrowser, currentSubscription, unsubscribeBrowser } from "./pushClient";

/** "Get the latest offers" strip above the footer (slot layout.beforeFooter, only when the webPush add-on is ON). */
export default function PushSubscribeStrip() {
  const [state, setState] = useState("loading"); // loading | off | on | blocked | hidden
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pushSupported()) { setState("hidden"); return; }
    if (Notification.permission === "denied") { setState("blocked"); return; }
    currentSubscription().then((s) => setState(s && Notification.permission === "granted" ? "on" : "off")).catch(() => setState("off"));
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") { await subscribeBrowser(await registerWorker()); setState("on"); }
      else if (perm === "denied") setState("blocked");
    } catch { /* offline or blocked: leave the strip as it is */ }
    setBusy(false);
  };
  const disable = async () => { setBusy(true); await unsubscribeBrowser(); setState("off"); setBusy(false); };

  if (state === "loading" || state === "hidden") return null;
  return (
    <section aria-label="Notifications" className="border-t border-primary-100 bg-gradient-to-r from-primary-100/60 via-brand-bg to-primary-100/60">
      <div className="celora-container flex flex-col items-center justify-between gap-3 py-5 text-center sm:flex-row sm:text-left">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-primary-600 shadow-sm"><BellRing size={18} /></span>
          <div>
            <p className="text-sm font-semibold text-surface-plum">{state === "on" ? "You're subscribed to offers & new drops" : "Subscribe for the latest offers"}</p>
            <p className="text-xs text-text-muted">
              {state === "blocked" ? "Notifications are blocked in your browser. Allow them in site settings to subscribe." : "Be the first to know about new arrivals and sales. Turn off any time."}
            </p>
          </div>
        </div>
        {state === "off" && <button type="button" onClick={enable} disabled={busy} className="celora-btn-primary shrink-0 !px-6 !py-2.5 text-sm">{busy ? "Please wait…" : "Notify me"}</button>}
        {state === "on" && (
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-sm font-medium text-primary-700"><Check size={16} />On</span>
            <button type="button" onClick={disable} disabled={busy} className="rounded-xl border border-primary-200 px-4 py-2 text-sm text-text-muted hover:bg-white">Turn off</button>
          </div>
        )}
      </div>
    </section>
  );
}
