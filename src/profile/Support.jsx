import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Mail, Phone, Truck, Undo2, CircleHelp, ChevronRight } from "lucide-react";
import Axios from "../utils/Axios";
import useStoreProfile, { whatsappLink } from "../hooks/useStoreProfile";

const day = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "");
const ref = (o) => o.orderID || String(o._id).slice(-8).toUpperCase();

const TOPICS = [
  { to: "/track-order", icon: Truck, title: "Track a parcel", text: "Live courier status by order number." },
  { to: "/return-exchange-policy", icon: Undo2, title: "Returns and refunds", text: "What can be returned and how long it takes." },
  { to: "/faq", icon: CircleHelp, title: "Common questions", text: "Shades, delivery, payments and more." },
];

export default function Support() {
  const store = useStoreProfile();
  const [orders, setOrders] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await Axios.get("/orders/myorders");
        setOrders((res.data.orders || []).slice(0, 4));
      } catch {
        /* the contact details below still work without orders */
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const generalChat = whatsappLink(store.social.whatsapp, "Hi, I need help.");
  const orderChat = (o) => whatsappLink(store.social.whatsapp, `Hi, I need help with order ${ref(o)} (${o.orderStatus}).`);
  const orderMail = (o) =>
    store.supportEmail ? `mailto:${store.supportEmail}?subject=${encodeURIComponent(`Help with order ${ref(o)}`)}` : "";

  return (
    <section className="max-w-3xl space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-medium text-brand-text sm:text-3xl">Help and support</h1>
        <p className="mt-1 text-sm text-text-secondary">Pick the order you need help with, or reach us directly.</p>
      </div>

      {/* Orders: a message that already carries the order number */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-brand-text">Help with an order</h2>
        {!loaded ? (
          <div className="h-28 animate-pulse rounded-2xl border border-border bg-surface" role="status" aria-label="Loading orders" />
        ) : orders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border px-6 py-8 text-center text-sm text-text-muted">
            You have no orders yet. For anything else, use the contact details below.
          </p>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {orders.map((o) => {
              const chat = orderChat(o);
              const mail = orderMail(o);
              return (
                <div key={o._id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="break-all text-sm font-medium text-brand-text">#{ref(o)}</p>
                    <p className="text-xs text-text-muted">{o.orderStatus} · {day(o.placedAt)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Link to={`/order/${o._id}`} className="inline-flex min-h-10 items-center rounded-lg px-3 text-xs font-medium text-text-secondary hover:text-primary-600">
                      {o.orderStatus === "Delivered" ? "Return or review" : "Track"}
                    </Link>
                    {(chat || mail) ? (
                      <a
                        href={chat || mail}
                        target={chat ? "_blank" : undefined}
                        rel={chat ? "noopener noreferrer" : undefined}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-surface-plum px-3.5 text-xs font-semibold text-white transition-colors hover:bg-primary-700"
                      >
                        {chat ? <MessageCircle size={14} aria-hidden="true" /> : <Mail size={14} aria-hidden="true" />}
                        Ask about this
                      </a>
                    ) : (
                      <Link to="/contact-us" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-surface-plum px-3.5 text-xs font-semibold text-white transition-colors hover:bg-primary-700">
                        Ask about this
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick answers */}
      <div className="grid gap-3 sm:grid-cols-3">
        {TOPICS.map((topic) => {
          const { to, title, text } = topic;
          const Icon = topic.icon;
          return (
          <Link key={to} to={to} className="group rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-primary-300">
            <Icon size={18} className="text-primary-600" aria-hidden="true" />
            <p className="mt-3 flex items-center justify-between text-sm font-semibold text-brand-text">
              {title}
              <ChevronRight size={15} className="text-text-muted transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </p>
            <p className="mt-1 text-xs leading-relaxed text-text-muted">{text}</p>
          </Link>
          );
        })}
      </div>

      {/* Reach the team: only what this store has configured is shown */}
      <div className="rounded-2xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold text-brand-text">Talk to {store.name}</h2>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {store.supportPhone && (
            <a className="inline-flex min-h-10 items-center gap-2 text-primary-700 hover:underline" href={`tel:${store.supportPhone.replace(/\s+/g, "")}`}>
              <Phone size={15} aria-hidden="true" />
              {store.supportPhone}
            </a>
          )}
          {store.supportEmail && (
            <a className="inline-flex min-h-10 items-center gap-2 break-all text-primary-700 hover:underline" href={`mailto:${store.supportEmail}`}>
              <Mail size={15} aria-hidden="true" />
              {store.supportEmail}
            </a>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          {generalChat && (
            <a href={generalChat} target="_blank" rel="noopener noreferrer" className="celora-btn-primary px-5 text-xs uppercase tracking-wider">
              <MessageCircle size={15} aria-hidden="true" />
              Chat on WhatsApp
            </a>
          )}
          <Link to="/contact-us" className="inline-flex min-h-12 items-center px-2 text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-brand-text">
            Contact page
          </Link>
        </div>
      </div>
    </section>
  );
}
