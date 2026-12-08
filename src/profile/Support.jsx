import React from "react";
import { Link } from "react-router-dom";
import { Smile } from "lucide-react";
import useStoreProfile, { whatsappLink } from "../hooks/useStoreProfile";

export default function Support() {
  const store = useStoreProfile();
  const chat = whatsappLink(store.social.whatsapp, "Hi, I need help with my order.");
  const buttonClass = "celora-btn-primary text-xs uppercase tracking-wider";

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-2xl sm:text-3xl font-medium text-brand-text mb-2">Customer Support</h1>
      <p className="text-text-secondary text-sm mb-6">
        Need help regarding your orders or products? Contact our support team.
      </p>

      <div className="celora-card p-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center shrink-0">
            <Smile className="text-primary-600" size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="font-sans text-base font-semibold text-brand-text">Get in touch</h2>
            <p className="text-text-muted text-xs sm:text-sm mt-0.5">Please keep your order number handy.</p>
            {store.supportEmail && (
              <a className="mt-2 block break-all text-sm text-primary-700 hover:underline" href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>
            )}
            {store.supportPhone && (
              <a className="mt-1 block text-sm text-primary-700 hover:underline" href={`tel:${store.supportPhone.replace(/\s+/g, "")}`}>{store.supportPhone}</a>
            )}
            <div className="mt-4">
              {chat ? (
                <a href={chat} target="_blank" rel="noopener noreferrer" className={buttonClass}>Chat on WhatsApp</a>
              ) : (
                <Link to="/contact-us" className={buttonClass}>Go to Contact page</Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
