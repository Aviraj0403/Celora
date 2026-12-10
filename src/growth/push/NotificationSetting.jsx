import React, { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { useGrowthFlags } from "../flags";
import { pushSupported, registerWorker, subscribeBrowser, currentSubscription, unsubscribeBrowser } from "./pushClient";

/** Notifications on/off switch for the profile page. Renders nothing unless the webPush add-on is ON and the browser supports push. */
export default function NotificationSetting() {
  const flags = useGrowthFlags();
  const [state, setState] = useState("loading"); // loading | off | on | blocked | hidden
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pushSupported()) { setState("hidden"); return; }
    if (Notification.permission === "denied") { setState("blocked"); return; }
    currentSubscription().then((s) => setState(s && Notification.permission === "granted" ? "on" : "off")).catch(() => setState("off"));
  }, []);

  if (!flags.webPush || state === "loading" || state === "hidden") return null;

  const toggle = async () => {
    setBusy(true);
    try {
      if (state === "on") { await unsubscribeBrowser(); setState("off"); }
      else {
        const perm = await Notification.requestPermission();
        if (perm === "granted") { await subscribeBrowser(await registerWorker()); setState("on"); }
        else if (perm === "denied") setState("blocked");
      }
    } catch { /* leave as is */ }
    setBusy(false);
  };

  const on = state === "on";
  return (
    <div className="celora-card mt-4 flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600"><BellRing size={18} /></span>
        <div>
          <p className="text-sm font-semibold text-surface-plum">Offer & order notifications</p>
          <p className="text-xs text-text-muted">{state === "blocked" ? "Blocked in your browser. Allow notifications in site settings to turn on." : "Get order updates and new offers on this device."}</p>
        </div>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label="Notifications" disabled={busy || state === "blocked"} onClick={toggle}
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${on ? "bg-primary-600" : "bg-border-strong"}`}>
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-6" : "translate-x-1"}`} />
      </button>
    </div>
  );
}
