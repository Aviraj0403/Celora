import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, XCircle, Clock, AlertTriangle, PackageCheck } from "lucide-react";
import Axios from "../utils/Axios";

/** Public COD confirmation page (/cod-confirm/<orderId>.<token>). No login needed. */
export default function CodConfirm() {
  const { token: param } = useParams();
  const [orderId, token] = String(param || "").split(".");
  const linkOk = /^[a-f0-9]{24}$/i.test(orderId || "") && /^[a-f0-9]{64}$/.test(token || "");
  const [state, setState] = useState(linkOk ? "ask" : "invalid"); // ask | busy | confirmed | cancelled | expired | invalid | error
  const [confirmCancel, setConfirmCancel] = useState(false);

  const send = async (action) => {
    setState("busy");
    try {
      await Axios.post("/cod-shield/confirm", { orderId, token, action });
      setState(action === "confirm" ? "confirmed" : "cancelled");
    } catch (e) {
      const s = e?.response?.status;
      setState(s === 410 ? "expired" : s === 400 || s === 403 || s === 404 ? "invalid" : "error");
    }
  };

  const view = {
    confirmed: { Icon: CheckCircle2, cls: "bg-success-bg border-success-border text-success-text", title: "Order confirmed", text: "Thank you! We are getting your order ready for dispatch." },
    cancelled: { Icon: XCircle, cls: "bg-danger-bg border-danger-border text-danger-text", title: "Order cancelled", text: "Your order has been cancelled. You can place a new order any time." },
    expired: { Icon: Clock, cls: "bg-warning-bg border-warning-border text-warning-text", title: "Link no longer active", text: "This order was already confirmed, cancelled or has closed, so nothing more is needed." },
    invalid: { Icon: AlertTriangle, cls: "bg-warning-bg border-warning-border text-warning-text", title: "This link is not valid", text: "Please check the link in your message, or contact the store for help." },
    error: { Icon: AlertTriangle, cls: "bg-danger-bg border-danger-border text-danger-text", title: "Something went wrong", text: "We could not reach the store. Please check your connection and try again." },
  }[state];

  const IconComp = view?.Icon;

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md items-center justify-center px-4 py-12 bg-brand-bg">
      <div className="celora-card w-full p-6 sm:p-8 text-center">
        {view ? (
          <>
            <div className={`w-14 h-14 rounded-full border flex items-center justify-center mx-auto ${view.cls}`} aria-hidden="true">
              <IconComp size={26} strokeWidth={1.7} />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-medium text-brand-text">{view.title}</h1>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">{view.text}</p>
            {state === "error" && (
              <button type="button" onClick={() => setState("ask")} className="mt-5 celora-btn-primary w-full py-3 text-xs uppercase tracking-wider">
                Try again
              </button>
            )}
            <Link to="/" className="mt-5 inline-block text-xs font-semibold text-primary-700 underline hover:text-primary-600">Continue shopping</Link>
          </>
        ) : (
          <>
            <div className="w-14 h-14 rounded-full bg-primary-50 border border-primary-100 text-primary-600 flex items-center justify-center mx-auto" aria-hidden="true">
              <PackageCheck size={26} strokeWidth={1.7} />
            </div>
            <h1 className="mt-4 font-serif text-2xl font-medium text-brand-text">Confirm your Cash on Delivery order</h1>
            <p className="mt-2 text-sm text-text-secondary leading-relaxed">Please confirm that you want this order. Unconfirmed orders may be cancelled automatically.</p>
            {!confirmCancel ? (
              <div className="mt-6 flex flex-col gap-3">
                <button type="button" disabled={state === "busy"} onClick={() => send("confirm")} className="celora-btn-primary w-full py-3.5 text-xs uppercase tracking-wider">
                  {state === "busy" ? "Please wait..." : "Yes, confirm my order"}
                </button>
                <button type="button" disabled={state === "busy"} onClick={() => setConfirmCancel(true)} className="celora-btn-secondary w-full py-3 text-xs uppercase tracking-wider">
                  Cancel my order
                </button>
              </div>
            ) : (
              <div className="mt-6 flex flex-col gap-3">
                <p className="text-sm font-medium text-brand-text">Are you sure you want to cancel?</p>
                <button type="button" disabled={state === "busy"} onClick={() => send("reject")} className="w-full py-3 rounded-xl bg-danger-text text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60 hover:opacity-90 transition">
                  {state === "busy" ? "Please wait..." : "Yes, cancel my order"}
                </button>
                <button type="button" disabled={state === "busy"} onClick={() => setConfirmCancel(false)} className="celora-btn-secondary w-full py-3 text-xs uppercase tracking-wider">
                  Go back
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
