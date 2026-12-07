import React, { useState } from "react";
import { Link } from "react-router-dom";
import useStoreProfile, { whatsappLink } from "../../hooks/useStoreProfile";
import usePageMeta from "../../hooks/usePageMeta";
import { ArrowUpRight, ChevronRight, Phone, Mail, MapPin, Flower2, MessageCircle, Package, Gift, Check } from "lucide-react";

const inputClass = "mt-2 w-full rounded-xl border border-[#dfd0d9] bg-[#fcf7f6] px-4 py-3 text-sm text-[#4b2b3f] outline-none transition placeholder:text-[#b38ea4] hover:border-[#c4a6b7] focus:border-[#b0385c] focus:ring-2 focus:ring-[#b0385c]/10";

export default function ContactUs() {
  const [draftReady, setDraftReady] = useState(false);
  const store = useStoreProfile();
  usePageMeta({ title: `Contact Us | ${store.name}`, description: `Get in touch with ${store.name} for order help, product questions and support.`, canonical: "/contact-us" });
  // Contact details come only from the store profile; anything not configured is hidden.
  const email = store.supportEmail;
  const phone = store.supportPhone;
  const address = store.address;
  const chat = whatsappLink(store.social.whatsapp);
  const cardClass = "group flex min-w-0 items-center gap-4 rounded-2xl border border-[#e1d3db] bg-[#fffaf9] px-5 py-5 transition-colors hover:border-[#b28ba2]";

  const composeMessage = (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") || "").trim();
    const replyTo = String(fields.get("email") || "").trim();
    const subject = String(fields.get("subject") || "");
    const message = String(fields.get("message") || "").trim();
    const body = `Name: ${name}\nEmail: ${replyTo}\n\n${message}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setDraftReady(true);
  };

  return (
    <section className="min-h-screen bg-[#faf0ee] text-[#492b3e] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#b0385c]" aria-labelledby="contact-heading">
      <div className="relative isolate overflow-hidden border-b border-[#e9d6d1] bg-[#f1dcd7]">
        <Flower2 className="pointer-events-none absolute -right-12 top-8 -z-10 size-[340px] -rotate-12 text-[#ab8099]/10 sm:right-8" strokeWidth={0.6} aria-hidden="true" />
        <div className="mx-auto max-w-[1280px] px-5 pb-10 pt-6 sm:px-8 sm:pb-14 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-9 flex items-center gap-2 text-[11px] text-[#9a6785] sm:mb-12"><Link to="/" className="transition-colors hover:text-[#7d2741]">Home</Link><ChevronRight size={12} aria-hidden="true" /><span aria-current="page" className="text-[#704b61]">Contact us</span></nav>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div><p className="mb-3 flex items-center gap-2.5 text-[11px] font-semibold tracking-[.22em] text-[#a93558] sm:text-[11px]"><span className="h-px w-7 bg-[#9d6b88]" aria-hidden="true" />WE'RE JUST A CONVERSATION AWAY</p><h1 id="contact-heading" className="font-serif text-[42px] font-normal leading-[1.08] tracking-[-.04em] text-[#4b273e] sm:text-[58px] lg:text-[68px]">A little help.<br /><em className="font-normal text-[#a73557]">A warm conversation.</em></h1></div>
            <p className="max-w-[325px] text-[13px] leading-7 text-[#8a5c77] lg:pb-1">A question about your order, a shade, a routine or a gift? We'd love to hear from you.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10">
        {(phone || email || chat) ? (
          <div className="grid grid-cols-1 gap-3 py-7 sm:gap-4 sm:py-9 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
            {phone && (
              <a href={`tel:${phone.replace(/\s+/g, "")}`} className={cardClass}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f1dbd5] text-[#865973]"><Phone size={18} strokeWidth={1.5} aria-hidden="true" /></span><div className="min-w-0 flex-1"><p className="mb-1 text-[11px] tracking-[.15em] text-[#a2738e]">GIVE US A CALL</p><p className="text-sm font-medium text-[#592d49]">{phone}</p></div><ArrowUpRight size={15} className="shrink-0 text-[#9f708b]" aria-hidden="true" />
              </a>
            )}
            {email && (
              <a href={`mailto:${email}`} className={cardClass}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e8ebdf] text-[#747b53]"><Mail size={18} strokeWidth={1.5} aria-hidden="true" /></span><div className="min-w-0 flex-1"><p className="mb-1 text-[11px] tracking-[.15em] text-[#a2738e]">DROP US A NOTE</p><p className="break-all text-[12px] font-medium text-[#592d49]">{email}</p></div><ArrowUpRight size={15} className="shrink-0 text-[#9f708b]" aria-hidden="true" />
              </a>
            )}
            {chat && (
              <a href={chat} target="_blank" rel="noopener noreferrer" className={cardClass}>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eee2df] text-[#9b6886]"><MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" /></span><div className="min-w-0 flex-1"><p className="mb-1 text-[11px] tracking-[.15em] text-[#a2738e]">WHATSAPP</p><p className="text-sm font-medium text-[#592d49]">Chat with us</p></div><ArrowUpRight size={15} className="shrink-0 text-[#9f708b]" aria-hidden="true" />
              </a>
            )}
          </div>
        ) : (
          <p className="py-7 text-sm leading-7 text-[#8a5c77] sm:py-9">{store.isLoading ? "Loading contact details…" : "Our contact details are being updated. In the meantime, order tracking and our FAQs are below."}</p>
        )}

        <div className={`grid min-w-0 gap-6 lg:gap-8 ${email && address ? "lg:grid-cols-[1.05fr_.95fr]" : ""}`}>
          {email && (
          <div className="min-w-0 rounded-[24px] border border-[#e1d3db] bg-[#fffaf9] p-5 sm:p-8 lg:p-9">
            <div className="mb-7 flex items-start justify-between gap-4"><div><p className="mb-2 text-[11px] font-medium tracking-[.2em] text-[#9e6d8a]">LET'S TALK</p><h2 className="font-serif text-[29px] font-normal tracking-tight text-[#502b42] sm:text-[32px]">What's on your mind?</h2><p className="mt-2 text-xs leading-6 text-[#996c86]">A few details will help us point you in the right direction.</p></div><MessageCircle className="mt-1 size-6 shrink-0 text-[#b48fa5]" strokeWidth={1.2} aria-hidden="true" /></div>

            <form onSubmit={composeMessage} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div><label htmlFor="contact-name" className="text-xs font-medium text-[#6e4a5f]">Your name <span className="text-[#9b6986]">*</span></label><input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Your full name" required maxLength={120} className={inputClass} /></div>
                <div><label htmlFor="contact-email" className="text-xs font-medium text-[#6e4a5f]">Email address <span className="text-[#9b6986]">*</span></label><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} className={inputClass} /></div>
              </div>
              <div>
                <label htmlFor="contact-subject" className="text-xs font-medium text-[#6e4a5f]">How can we help? <span className="text-[#9b6986]">*</span></label>
                <select id="contact-subject" name="subject" required defaultValue="" className={inputClass}>
                  <option value="" disabled>Select a topic</option>
                  <option>Help with my order</option>
                  <option>Product enquiry</option>
                  <option>Returns or exchanges</option>
                  <option>Bulk orders & gifting</option>
                  <option>Partnerships & collaboration</option>
                  <option>Feedback or something else</option>
                </select>
              </div>
              <div><label htmlFor="contact-message" className="text-xs font-medium text-[#6e4a5f]">Your message <span className="text-[#9b6986]">*</span></label><textarea id="contact-message" name="message" rows={5} required maxLength={3000} placeholder="Tell us a little more. For order queries, please include your order number." className={`${inputClass} min-h-[140px] resize-y`} /></div>
              <div className="border-t border-[#eddcd8] pt-5"><button type="submit" aria-describedby="email-draft-note" className="inline-flex w-full cursor-pointer items-center justify-center gap-6 rounded-full bg-[#922e4c] px-6 py-3.5 text-xs font-medium text-[#feebe6] transition-colors hover:bg-[#6e2553] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#922e4c] sm:w-auto">Compose your message<ArrowUpRight size={16} aria-hidden="true" /></button><p id="email-draft-note" className="mt-3 max-w-[390px] text-[11px] leading-5 text-[#a3748f]">Opens your email app with a draft ready to send. You can also email us directly at {email}.</p></div>
              {draftReady && <p role="status" className="flex items-start gap-2 rounded-xl border border-[#d9dfc8] bg-[#f1f4e9] p-3 text-xs leading-6 text-[#68744c]"><Check size={15} className="mt-1 shrink-0" aria-hidden="true" />Your email draft is ready. If your email app didn't open, use the email link above to reach us.</p>}
            </form>
          </div>
          )}

          {address && (
            <div className="min-w-0 self-start rounded-[24px] bg-[#eedad5] p-6 sm:p-7"><div className="mb-3 flex items-center gap-2 text-[11px] font-medium tracking-[.18em] text-[#93627f]"><MapPin size={14} aria-hidden="true" />OUR ADDRESS</div><p className="whitespace-pre-line text-sm leading-7 text-[#8f5f7b]">{address}</p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-3 text-xs font-medium text-[#592c49] underline">Open in Google Maps<ArrowUpRight size={14} aria-hidden="true" /></a></div>
          )}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3 lg:mt-10">
          <Link to="/track-order" className="group flex items-start gap-4 rounded-2xl border border-[#dfcfd8] p-5 transition-colors hover:bg-[#f0dad5]"><Package size={20} strokeWidth={1.4} className="mt-0.5 shrink-0 text-[#976482]" aria-hidden="true" /><div className="flex-1"><h3 className="font-sans text-sm font-medium text-[#5f3f52]">Looking for your order?</h3><p className="mt-1.5 text-xs leading-6 text-[#9f6e8b]">Follow its journey to your doorstep.</p></div><ArrowUpRight size={14} className="mt-1 shrink-0 text-[#a3748f]" aria-hidden="true" /></Link>
          <Link to="/faq" className="group flex items-start gap-4 rounded-2xl border border-[#dfcfd8] p-5 transition-colors hover:bg-[#f0dad5]"><MessageCircle size={20} strokeWidth={1.4} className="mt-0.5 shrink-0 text-[#976482]" aria-hidden="true" /><div className="flex-1"><h3 className="font-sans text-sm font-medium text-[#5f3f52]">A quick question?</h3><p className="mt-1.5 text-xs leading-6 text-[#9f6e8b]">Our FAQs are a good place to start.</p></div><ArrowUpRight size={14} className="mt-1 shrink-0 text-[#a3748f]" aria-hidden="true" /></Link>
          {email && <a href={`mailto:${email}?subject=Bulk%20orders%20%26%20gifting`} className="group flex items-start gap-4 rounded-2xl border border-[#dfcfd8] p-5 transition-colors hover:bg-[#f0dad5]"><Gift size={20} strokeWidth={1.4} className="mt-0.5 shrink-0 text-[#976482]" aria-hidden="true" /><div className="flex-1"><h3 className="font-sans text-sm font-medium text-[#5f3f52]">Something special in mind?</h3><p className="mt-1.5 text-xs leading-6 text-[#9f6e8b]">Let's talk gifting and bulk orders.</p></div><ArrowUpRight size={14} className="mt-1 shrink-0 text-[#a3748f]" aria-hidden="true" /></a>}
        </div>
      </div>
    </section>
  );
}
