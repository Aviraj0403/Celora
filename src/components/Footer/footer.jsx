import React from "react";
import { FaCcVisa, FaCcMastercard } from "react-icons/fa";
import { SiRazorpay } from "react-icons/si";
import { ArrowUpRight, ArrowUp, Sparkles, MapPin, Phone, Heart, UserRound, Package, Wallet, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import { getMenuCategories } from "../../services/categoryApi";
import useStoreProfile from "../../hooks/useStoreProfile";
import { FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp } from "react-icons/fa";
import BrandMark from "../BrandMark";
import { openConsentPreferences } from "../../marketing/api";

const footerLinkClass = "inline-flex py-1 text-[13px] text-[#c2a4b6] transition-colors hover:text-[#e9dac5]";
const accountLinkClass = "inline-flex items-center gap-2 rounded-full border border-[#d5b78d]/20 px-3.5 py-2 text-[11px] text-[#c8acbc] transition-colors hover:border-[#d5b78d]/60 hover:bg-[#d5b78d]/5 hover:text-[#e9dac5]";

export default function Footer() {
  const { data: storeSettings } = useQuery({
    queryKey: ["publicSettings"],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });
  const store = useStoreProfile();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: getMenuCategories, staleTime: 10 * 60 * 1000 });
  const footerCategories = (Array.isArray(categories) ? categories : []).filter((c) => c?.slug).slice(0, 4);
  // Contact details come from the tenant settings only; anything not configured stays hidden.
  const { supportEmail, supportPhone, address } = store;
  const socials = [
    { key: "instagram", href: store.social.instagram, label: "Instagram", Icon: FaInstagram },
    { key: "facebook", href: store.social.facebook, label: "Facebook", Icon: FaFacebookF },
    { key: "youtube", href: store.social.youtube, label: "YouTube", Icon: FaYoutube },
    { key: "whatsapp", href: store.social.whatsapp, label: "WhatsApp", Icon: FaWhatsapp },
  ].filter((s) => /^https?:[/][/]/.test(s.href || ""));
  const combosOn = useCombosEnabled();
  const isWalletEnabled = storeSettings?.walletEnabled !== false && storeSettings?.modules?.wallet !== false;
  const isWishlistEnabled = storeSettings?.wishlistEnabled !== false && storeSettings?.modules?.wishlist !== false;

  return (
    <footer className="overflow-hidden bg-[#2b1c26] font-sans text-[#f3d8d1] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-[#c9a26c] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-4 [&_button:focus-visible]:outline-[#c9a26c]">
      <div className="relative isolate overflow-hidden border-t border-[#e2ceb2] bg-[#eed2cb] px-6 py-10 sm:px-10 lg:px-16 lg:py-12">
        <Sparkles className="pointer-events-none absolute -right-12 -top-12 -z-10 size-72 rotate-12 text-[#a67a94]/15 sm:right-[30%]" strokeWidth={0.5} aria-hidden="true" />
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-7 md:flex-row md:items-center">
          <div><p className="mb-3 text-[11px] font-medium tracking-[.22em] text-[#a03354] sm:text-[11px]">BEAUTY, YOUR WAY</p><h2 className="font-serif text-[34px] font-normal leading-[1.1] tracking-[-.035em] text-[#4e2940] sm:text-[44px]">Glow,<br /><em className="font-normal text-[#a63557]">in your own shade.</em></h2></div>
          <div className="md:pr-4"><Link to="/#categories" className="inline-flex items-center gap-8 rounded-full bg-[#5a2b49] px-6 py-3.5 text-xs font-medium text-[#fde6e1] transition-colors hover:bg-[#832a45]">Find your everyday favourites<ArrowUpRight size={17} aria-hidden="true" /></Link><p className="mt-3 text-[11px] text-[#91607d] md:text-center">For every tone. For everyone.</p></div>
        </div>
      </div>

      <div className="mx-auto max-w-[1568px] px-6 sm:px-10 lg:px-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 py-10 lg:grid-cols-[1.3fr_.7fr_.8fr_1.1fr] lg:gap-12 lg:py-14">
          <div className="col-span-2 lg:col-span-1">
            <BrandMark variant="light" size="md" className="w-fit" />
            <p className="mb-5 mt-5 max-w-[280px] text-[13px] leading-7 text-[#b590a6]">Makeup, lips, skincare, haircare and fragrance for every skin tone and everyone. Wear it your way.</p>
            <Link to="/about-us" className="inline-flex items-center gap-3 border-b border-[#d16e8c]/35 pb-1.5 text-xs text-[#d8bc94] transition-colors hover:border-[#eadbc7] hover:text-[#eadbc7]">The story of Celora<ArrowUpRight size={14} aria-hidden="true" /></Link>
          </div>

          <nav aria-label="Footer shopping links">
            <h3 className="mb-4 font-sans text-[11px] font-medium uppercase tracking-[.2em] text-[#dec6a4]">Discover</h3>
            <ul className="space-y-2">
              <li><Link to="/#categories" className={footerLinkClass}>All collections</Link></li>
              <li><Link to="/new-products" className={footerLinkClass}>New arrivals</Link></li>
              <li><Link to="/#best-sellers" className={footerLinkClass}>Best sellers</Link></li>
              {combosOn && <li><Link to="/combos" className={footerLinkClass}>Combos & bundles</Link></li>}
              {footerCategories.map((c) => (
                <li key={c.slug}><Link to={`/${c.slug}`} className={footerLinkClass}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer customer care links">
            <h3 className="mb-4 font-sans text-[11px] font-medium uppercase tracking-[.2em] text-[#dec6a4]">Here to help</h3>
            <ul className="space-y-2">
              <li><Link to="/track-order" className={footerLinkClass}>Track your order</Link></li>
              <li><Link to="/shipping-info" className={footerLinkClass}>Shipping & delivery</Link></li>
              <li><Link to="/return-exchange-policy" className={footerLinkClass}>Returns & exchanges</Link></li>
              <li><Link to="/cancellation-refund-policy" className={footerLinkClass}>Cancellation & refunds</Link></li>
              <li><Link to="/shipping-policy" className={footerLinkClass}>Shipping policy</Link></li>
              <li><Link to="/privacy-policy" className={footerLinkClass}>Privacy policy</Link></li>
              <li><Link to="/terms-and-conditions" className={footerLinkClass}>Terms & conditions</Link></li>
              {storeSettings?.marketing?.enabled === true && storeSettings?.marketing?.consentRequired === true && (
                <li><button type="button" onClick={openConsentPreferences} className={footerLinkClass}>Cookie & ad preferences</button></li>
              )}
              <li><Link to="/faq" className={footerLinkClass}>Common questions</Link></li>
              <li><Link to="/contact-us" className={footerLinkClass}>Contact us</Link></li>
            </ul>
          </nav>

          <div className="col-span-2 border-t border-[#d5b78d]/15 pt-7 lg:col-span-1 lg:border-t-0 lg:pt-0">
            <h3 className="mb-4 font-sans text-[11px] font-medium uppercase tracking-[.2em] text-[#dec6a4]">Let's stay connected</h3>
            {supportEmail ? (
              <a href={`mailto:${supportEmail}`} className="group flex w-fit max-w-full items-center gap-2 border-b border-[#d5b78d]/30 pb-2 text-[14px] text-[#eadbc6] transition-colors hover:text-white sm:text-base">{supportEmail}<ArrowUpRight size={15} className="shrink-0" aria-hidden="true" /></a>
            ) : (
              <Link to="/contact-us" className="group flex w-fit max-w-full items-center gap-2 border-b border-[#d5b78d]/30 pb-2 text-[14px] text-[#eadbc6] transition-colors hover:text-white sm:text-base">Get in touch<ArrowUpRight size={15} className="shrink-0" aria-hidden="true" /></Link>
            )}
            <div className="mt-5 space-y-3.5 text-xs leading-6 text-[#b590a6]">
              {supportPhone && <a href={`tel:${supportPhone.replace(/\s+/g, "")}`} className="flex w-fit items-center gap-2.5 transition-colors hover:text-[#e9dac5]"><Phone size={14} className="shrink-0 text-[#a2738e]" aria-hidden="true" />{supportPhone}</a>}
              {address && <p className="flex items-start gap-2.5"><MapPin size={14} className="mt-1 shrink-0 text-[#a2738e]" aria-hidden="true" /><span>{address}</span></p>}
            </div>
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-3" aria-label="Social media">
                {socials.map(({ key, href, label, Icon }) => (
                  <li key={key}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-8 place-items-center rounded-full border border-[#d5b78d]/25 text-[#ddc5a3] transition-colors hover:text-[#e9dac5]"><Icon size={14} aria-hidden="true" /></a></li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 border-y border-[#d5b78d]/15 py-5 md:flex-row md:items-center">
          <nav aria-label="Footer account links" className="flex flex-wrap gap-2">
            <Link to="/profile" className={accountLinkClass}><UserRound size={13} aria-hidden="true" />My account</Link>
            <Link to="/profile" className={accountLinkClass}><Package size={13} aria-hidden="true" />My orders</Link>
            {isWishlistEnabled && <Link to="/wishlist" className={accountLinkClass}><Heart size={13} aria-hidden="true" />Wishlist</Link>}
            {isWalletEnabled && <Link to="/wallet" className={accountLinkClass}><Wallet size={13} aria-hidden="true" />Wallet</Link>}
            <Link to="/cart" className={accountLinkClass}><ShoppingBag size={13} aria-hidden="true" />Shopping bag</Link>
          </nav>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })} className="flex w-fit shrink-0 cursor-pointer items-center gap-3 text-[11px] text-[#b793a8] transition-colors hover:text-[#e9dac5]">Back to top<span className="grid size-8 place-items-center rounded-full border border-[#d5b78d]/25"><ArrowUp size={13} aria-hidden="true" /></span></button>
        </div>

        <div className="pointer-events-none select-none overflow-hidden pb-2 pt-7 text-center sm:pt-9" aria-hidden="true"><span className="block font-serif text-[clamp(48px,12.8vw,184px)] font-normal leading-none tracking-[-.055em] text-[#dcc39f]/10">Celora</span></div>

        <div className="flex flex-col items-start justify-between gap-5 border-t border-[#d5b78d]/10 pb-24 pt-6 text-[11px] text-[#9f738d] md:flex-row md:items-center md:py-6">
          <div><p>© {new Date().getFullYear()} {store.name}. All rights reserved.</p><p className="mt-1.5 text-[#7f596f]">Developed by <a href="https://www.jdinfotechsolutions.in/" target="_blank" rel="noopener noreferrer" className="text-[#a87c96] transition-colors hover:text-[#e9dac5]">JD Infotech Solutions<ArrowUpRight className="ml-1 inline size-2.5" aria-hidden="true" /></a></p></div>
          <div className="flex flex-wrap items-center gap-2" aria-label="Payment methods">
            <span className="mr-2 text-[11px] text-[#9f738d]">Ways to pay</span>
            <span className="grid h-7 w-10 place-items-center rounded border border-[#d5b78d]/20 bg-[#feede8]/5 text-[#ddc5a3]" aria-label="Visa"><FaCcVisa size={23} aria-hidden="true" /></span>
            <span className="grid h-7 w-10 place-items-center rounded border border-[#d5b78d]/20 bg-[#feede8]/5 text-[#ddc5a3]" aria-label="Mastercard"><FaCcMastercard size={23} aria-hidden="true" /></span>
            <span className="grid h-7 w-10 place-items-center rounded border border-[#d5b78d]/20 bg-[#feede8]/5 text-[11px] font-bold italic text-[#ddc5a3]">UPI</span>
            <span className="grid h-7 w-10 place-items-center rounded border border-[#d5b78d]/20 bg-[#feede8]/5 text-[#ddc5a3]" aria-label="Razorpay"><SiRazorpay size={15} aria-hidden="true" /></span>
          </div>
        </div>
      </div>
    </footer>
  );
}
