import React from "react";
import { Link } from "react-router-dom";
import useStoreProfile, { whatsappLink } from "../hooks/useStoreProfile";

export default function Support() {
  const store = useStoreProfile();
  const chat = whatsappLink(store.social.whatsapp, "Hi, I need help with my order.");

  return (
    <section>
      <h2 className="text-2xl">Help with an order</h2>
      <p className="lede mt-2">Keep your order number handy. You will find it under Orders.</p>
      {(store.supportEmail || store.supportPhone) && (
        <dl className="mt-5 divide-y divide-brand-text/10 border-y border-brand-text/10 text-sm">
          {store.supportEmail && (
            <div className="flex min-h-14 items-center justify-between gap-4"><dt className="text-brand-text/55">Email</dt><dd className="break-all"><a href={`mailto:${store.supportEmail}`} className="underline underline-offset-4">{store.supportEmail}</a></dd></div>
          )}
          {store.supportPhone && (
            <div className="flex min-h-14 items-center justify-between gap-4"><dt className="text-brand-text/55">Phone</dt><dd><a href={`tel:${store.supportPhone.replace(/\s+/g, "")}`} className="underline underline-offset-4">{store.supportPhone}</a></dd></div>
          )}
        </dl>
      )}
      <div className="mt-6">
        {chat
          ? <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-solid">Message us on WhatsApp</a>
          : <Link to="/contact-us" className="btn btn-solid">Contact us</Link>}
      </div>
    </section>
  );
}
