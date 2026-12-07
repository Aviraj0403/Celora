import React, { useState } from "react";
import { Link } from "react-router-dom";
import useStoreProfile, { whatsappLink } from "../../hooks/useStoreProfile";
import usePageMeta from "../../hooks/usePageMeta";
import { InfoPage, Block, SupportLines } from "./InfoPage";

const field = "mt-2 w-full border border-brand-text/25 bg-white px-4 py-3 text-base outline-none focus:border-accent";
const topics = ["Help with my order", "Product enquiry", "Returns or exchanges", "Bulk orders and gifting", "Partnerships", "Something else"];

export default function ContactUs() {
  const [draftReady, setDraftReady] = useState(false);
  const store = useStoreProfile();
  usePageMeta({ title: `Contact | ${store.name}`, description: `Order help and product questions for ${store.name}.`, canonical: "/contact-us" });
  // Contact details come only from the store profile; anything not configured is hidden.
  const { supportEmail: email, supportPhone: phone, address } = store;
  const chat = whatsappLink(store.social.whatsapp);

  const composeMessage = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key) => String(data.get(key) || "").trim();
    const body = `Name: ${value("name")}\nEmail: ${value("email")}\n\n${value("message")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(value("subject"))}&body=${encodeURIComponent(body)}`;
    setDraftReady(true);
  };

  return (
    <InfoPage title="Contact us" intro="Questions about an order, a shade or a product. Include your order ID if you have one.">
      <div className="mt-6">
        {email || phone || chat ? (
          <>
            {(email || phone) && <SupportLines store={store} />}
            {chat && <a href={chat} target="_blank" rel="noopener noreferrer" className="text-link">Chat on WhatsApp</a>}
          </>
        ) : (
          <p className="lede">{store.isLoading ? "Loading contact details…" : "Our contact details will be published here soon."}</p>
        )}
      </div>

      {email && (
        <Block title="Write to us">
          <form onSubmit={composeMessage} className="space-y-5 text-sm text-brand-text">
            <div className="grid gap-5 sm:grid-cols-2">
              <label>Name<input name="name" type="text" autoComplete="name" required maxLength={120} className={field} /></label>
              <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} className={field} /></label>
            </div>
            <label className="block">Topic
              <select name="subject" required defaultValue="" className={field}>
                <option value="" disabled>Choose a topic</option>
                {topics.map((topic) => <option key={topic}>{topic}</option>)}
              </select>
            </label>
            <label className="block">Message<textarea name="message" rows={5} required maxLength={3000} className={`${field} resize-y`} /></label>
            <button type="submit" className="btn btn-solid w-full sm:w-auto">Open email draft</button>
            <p className="text-sm text-brand-text/60">This opens your email app with the message filled in.</p>
            {draftReady && <p role="status" className="text-sm">Draft ready. If your email app did not open, write to {email}.</p>}
          </form>
        </Block>
      )}

      {address && (
        <Block title="Address">
          <p className="whitespace-pre-line">{address}</p>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noopener noreferrer" className="text-link">Open in Google Maps</a>
        </Block>
      )}

      <Block title="Quick links">
        <div className="flex flex-wrap gap-x-8">
          <Link to="/track-order" className="text-link">Track an order</Link>
          <Link to="/faq" className="text-link">FAQs</Link>
          <Link to="/return-exchange-policy" className="text-link">Returns</Link>
        </div>
      </Block>
    </InfoPage>
  );
}
