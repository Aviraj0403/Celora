import React from "react";
import { FaCcVisa, FaCcMastercard, FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp } from "react-icons/fa";
import { SiRazorpay } from "react-icons/si";
import {
  ArrowUpRight,
  ArrowUp,
  Sparkles,
  MapPin,
  Phone,
  Heart,
  UserRound,
  Package,
  Wallet,
  ShoppingBag,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import { getMenuCategories } from "../../services/categoryApi";
import useStoreProfile from "../../hooks/useStoreProfile";
import BrandMark from "../BrandMark";
import { openConsentPreferences } from "../../marketing/api";

const footerLinkClass =
  "inline-flex py-1 text-[13px] text-white/75 transition-colors hover:text-primary-300";
const accountLinkClass =
  "inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-[11px] font-medium text-white/85 transition-colors hover:border-primary-400/60 hover:bg-primary-600/20 hover:text-white";

export default function Footer() {
  const { data: storeSettings } = useQuery({
    queryKey: ["publicSettings"],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });
  const store = useStoreProfile();
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: getMenuCategories,
    staleTime: 10 * 60 * 1000,
  });
  const footerCategories = (Array.isArray(categories) ? categories : [])
    .filter((c) => c?.slug)
    .slice(0, 4);

  const { supportEmail, supportPhone, address } = store;
  const socials = [
    { key: "instagram", href: store.social.instagram, label: "Instagram", Icon: FaInstagram },
    { key: "facebook", href: store.social.facebook, label: "Facebook", Icon: FaFacebookF },
    { key: "youtube", href: store.social.youtube, label: "YouTube", Icon: FaYoutube },
    { key: "whatsapp", href: store.social.whatsapp, label: "WhatsApp", Icon: FaWhatsapp },
  ].filter((s) => /^https?:[/][/]/.test(s.href || ""));

  const combosOn = useCombosEnabled();
  const isWalletEnabled =
    storeSettings?.walletEnabled !== false && storeSettings?.modules?.wallet !== false;
  const isWishlistEnabled =
    storeSettings?.wishlistEnabled !== false && storeSettings?.modules?.wishlist !== false;

  return (
    <footer className="overflow-hidden bg-surface-plum font-sans text-white">
      {/* Pre-Footer Beauty Callout */}
      <div className="relative isolate overflow-hidden border-t border-primary-100 bg-primary-50 px-6 py-9 sm:px-10 lg:px-16 lg:py-11">
        <Sparkles
          className="pointer-events-none absolute -right-10 -top-10 -z-10 size-64 rotate-12 text-primary-200/40 sm:right-[28%]"
          strokeWidth={0.6}
          aria-hidden="true"
        />
        <div className="celora-container flex flex-col justify-between gap-6 px-0 md:flex-row md:items-center">
          <div>
            <p className="celora-eyebrow mb-2">Beauty, Your Way</p>
            <h2 className="font-serif text-3xl font-semibold leading-[1.1] text-brand-text sm:text-4xl">
              Glow, <em className="font-medium text-primary-600">in your own shade.</em>
            </h2>
          </div>
          <div className="flex flex-col items-start md:items-end">
            <Link
              to="/#categories"
              className="celora-btn-primary rounded-full !px-6 !py-3 text-xs uppercase tracking-wider"
            >
              Explore Beauty Categories
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
            <p className="mt-2.5 text-[11px] font-medium text-text-secondary">
              Authentic beauty delivered across India
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="celora-container">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 py-10 lg:grid-cols-[1.35fr_0.75fr_0.85fr_1.1fr] lg:gap-12 lg:py-14">
          <div className="col-span-2 lg:col-span-1">
            <BrandMark variant="light" size="md" className="w-fit" />
            <p className="mb-5 mt-4 max-w-[290px] text-[13px] leading-relaxed text-white/70">
              Makeup, lips, skincare, haircare and fragrance curated for every skin tone across India.
            </p>
            <Link
              to="/about-us"
              className="inline-flex items-center gap-2 border-b border-primary-400/50 pb-1 text-xs font-semibold text-primary-300 transition-colors hover:border-white hover:text-white"
            >
              The story of Celora
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <nav aria-label="Footer shopping links">
            <h3 className="mb-4 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-primary-300">
              Discover
            </h3>
            <ul className="space-y-1.5">
              <li><Link to="/#categories" className={footerLinkClass}>All collections</Link></li>
              <li><Link to="/new-products" className={footerLinkClass}>New arrivals</Link></li>
              <li><Link to="/#best-sellers" className={footerLinkClass}>Best sellers</Link></li>
              {combosOn && <li><Link to="/combos" className={footerLinkClass}>Combos &amp; bundles</Link></li>}
              {footerCategories.map((c) => (
                <li key={c.slug}>
                  <Link to={`/${c.slug}`} className={footerLinkClass}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer customer care links">
            <h3 className="mb-4 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-primary-300">
              Customer Care
            </h3>
            <ul className="space-y-1.5">
              <li><Link to="/track-order" className={footerLinkClass}>Track your order</Link></li>
              <li><Link to="/shipping-info" className={footerLinkClass}>Shipping &amp; delivery</Link></li>
              <li><Link to="/return-exchange-policy" className={footerLinkClass}>Returns &amp; exchanges</Link></li>
              <li><Link to="/cancellation-refund-policy" className={footerLinkClass}>Cancellation &amp; refunds</Link></li>
              <li><Link to="/shipping-policy" className={footerLinkClass}>Shipping policy</Link></li>
              <li><Link to="/privacy-policy" className={footerLinkClass}>Privacy policy</Link></li>
              <li><Link to="/terms-and-conditions" className={footerLinkClass}>Terms &amp; conditions</Link></li>
              {storeSettings?.marketing?.enabled === true &&
                storeSettings?.marketing?.consentRequired === true && (
                  <li>
                    <button type="button" onClick={openConsentPreferences} className={footerLinkClass}>
                      Cookie &amp; ad preferences
                    </button>
                  </li>
                )}
              <li><Link to="/faq" className={footerLinkClass}>FAQs</Link></li>
              <li><Link to="/contact-us" className={footerLinkClass}>Contact us</Link></li>
            </ul>
          </nav>

          <div className="col-span-2 border-t border-white/10 pt-7 lg:col-span-1 lg:border-t-0 lg:pt-0">
            <h3 className="mb-4 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-primary-300">
              Let&apos;s Stay Connected
            </h3>
            {supportEmail ? (
              <a
                href={`mailto:${supportEmail}`}
                className="group flex w-fit max-w-full items-center gap-2 border-b border-white/25 pb-2 text-sm font-medium text-white transition-colors hover:border-primary-300 hover:text-primary-200"
              >
                {supportEmail}
                <ArrowUpRight size={15} className="shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to="/contact-us"
                className="group flex w-fit max-w-full items-center gap-2 border-b border-white/25 pb-2 text-sm font-medium text-white transition-colors hover:border-primary-300 hover:text-primary-200"
              >
                Get in touch
                <ArrowUpRight size={15} className="shrink-0" aria-hidden="true" />
              </Link>
            )}
            <div className="mt-5 space-y-3 text-xs leading-relaxed text-white/70">
              {supportPhone && (
                <a
                  href={`tel:${supportPhone.replace(/\s+/g, "")}`}
                  className="flex w-fit items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Phone size={14} className="shrink-0 text-primary-300" aria-hidden="true" />
                  {supportPhone}
                </a>
              )}
              {address && (
                <p className="flex items-start gap-2.5">
                  <MapPin size={14} className="mt-0.5 shrink-0 text-primary-300" aria-hidden="true" />
                  <span>{address}</span>
                </p>
              )}
            </div>
            {socials.length > 0 && (
              <ul className="mt-5 flex gap-2.5" aria-label="Social media">
                {socials.map((social) => (
                  <li key={social.key}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="grid size-9 place-items-center rounded-full border border-white/20 text-white/80 transition-colors hover:border-primary-400 hover:bg-primary-600/20 hover:text-white"
                    >
                      {React.createElement(social.Icon, { size: 14, "aria-hidden": true })}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-y border-white/10 py-5 md:flex-row md:items-center">
          <nav aria-label="Footer account links" className="flex flex-wrap gap-2">
            <Link to="/profile" className={accountLinkClass}><UserRound size={13} aria-hidden="true" />My account</Link>
            <Link to="/profile" className={accountLinkClass}><Package size={13} aria-hidden="true" />My orders</Link>
            {isWishlistEnabled && (
              <Link to="/wishlist" className={accountLinkClass}><Heart size={13} aria-hidden="true" />Wishlist</Link>
            )}
            {isWalletEnabled && (
              <Link to="/wallet" className={accountLinkClass}><Wallet size={13} aria-hidden="true" />Wallet</Link>
            )}
            <Link to="/cart" className={accountLinkClass}><ShoppingBag size={13} aria-hidden="true" />Shopping bag</Link>
          </nav>
          <button
            type="button"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              })
            }
            className="flex w-fit shrink-0 cursor-pointer items-center gap-2.5 text-xs font-medium text-white/75 transition-colors hover:text-white"
          >
            Back to top
            <span className="grid size-8 place-items-center rounded-full border border-white/20">
              <ArrowUp size={13} aria-hidden="true" />
            </span>
          </button>
        </div>

        <div className="flex flex-col items-start justify-between gap-5 pb-24 pt-6 text-[11px] text-white/60 md:flex-row md:items-center md:py-6">
          <div>
            <p>© {new Date().getFullYear()} {store.name}. All rights reserved.</p>
            <p className="mt-1 text-white/45">
              Powered by{" "}
              <a
                href="https://www.jdinfotechsolutions.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/70 transition-colors hover:text-primary-300"
              >
                JD Infotech Solutions
                <ArrowUpRight className="ml-1 inline size-2.5" aria-hidden="true" />
              </a>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2" aria-label="Payment methods">
            <span className="mr-1 text-[11px] text-white/60">100% Secure Payments</span>
            <span className="grid h-7 w-10 place-items-center rounded border border-white/15 bg-white/10 text-white" aria-label="Visa">
              <FaCcVisa size={21} aria-hidden="true" />
            </span>
            <span className="grid h-7 w-10 place-items-center rounded border border-white/15 bg-white/10 text-white" aria-label="Mastercard">
              <FaCcMastercard size={21} aria-hidden="true" />
            </span>
            <span className="grid h-7 w-10 place-items-center rounded border border-white/15 bg-white/10 text-[10px] font-bold italic text-white">
              UPI
            </span>
            <span className="grid h-7 w-10 place-items-center rounded border border-white/15 bg-white/10 text-white" aria-label="Razorpay">
              <SiRazorpay size={14} aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
