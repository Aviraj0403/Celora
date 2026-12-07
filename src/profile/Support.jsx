import React from "react";
import { Link } from "react-router-dom";
import { Smile } from "lucide-react";
import useStoreProfile, { whatsappLink } from "../hooks/useStoreProfile";

export default function Support() {
  const store = useStoreProfile();
  const chat = whatsappLink(store.social.whatsapp, "Hi, I need help with my order.");
  const buttonClass = "inline-block bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition";

  return (
    <div>
      <h1 className="text-3xl font-bold text-primary-600 mb-6">Customer Support</h1>
      <p className="text-brand-text mb-6">
        Need help regarding your orders or products? Contact our support team.
      </p>

      <div className="p-6 border border-primary-100 rounded-xl shadow hover:shadow-lg transition duration-300">
        <div className="flex items-center gap-4">
          <Smile className="text-primary-500" size={32} />
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-brand-text">Get in touch</h2>
            <p className="text-gray-500 text-sm">Please keep your order number handy.</p>
            {store.supportEmail && (
              <a className="mt-1 block break-all text-sm text-primary-700 hover:underline" href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>
            )}
            {store.supportPhone && (
              <a className="mt-1 block text-sm text-primary-700 hover:underline" href={`tel:${store.supportPhone.replace(/\s+/g, "")}`}>{store.supportPhone}</a>
            )}
            <div className="mt-3">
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
