import React from "react";
import { FaCcVisa, FaCcMastercard } from "react-icons/fa";
import { SiRazorpay } from "react-icons/si";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import { getMenuCategories } from "../../services/categoryApi";
import useStoreProfile from "../../hooks/useStoreProfile";
import { FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp } from "react-icons/fa";
import BrandMark from "../BrandMark";
import { openConsentPreferences } from "../../marketing/api";

const footerLinkClass = "flex min-h-10 cursor-pointer items-center text-left text-sm text-white/70 transition-colors hover:text-white";
const headingClass = "mb-2 font-sans text-xs font-medium uppercase tracking-[0.14em] text-white";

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
    <footer className="bg-[#2b1c26] text-white">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-4 md:py-16">
        <div className="col-span-2 md:col-span-1">
          <BrandMark variant="light" size="md" className="w-fit" />
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">Makeup, skincare, haircare and fragrance, delivered across India.</p>
          <div className="mt-4 text-sm text-white/70">
            {supportEmail && <a href={`mailto:${supportEmail}`} className={`${footerLinkClass} break-all`}>{supportEmail}</a>}
            {supportPhone && <a href={`tel:${supportPhone.replace(/\s+/g, "")}`} className={footerLinkClass}>{supportPhone}</a>}
            {address && <p className="mt-2 max-w-xs leading-6">{address}</p>}
          </div>
          {socials.length > 0 && (
            <ul className="mt-3 flex" aria-label="Social media">
              {socials.map(({ key, href, label, Icon }) => (
                <li key={key}><a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-11 place-items-center text-white/70 hover:text-white"><Icon size={18} aria-hidden="true" /></a></li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Shop">
          <h2 className={headingClass}>Shop</h2>
          <Link to="/new-products" className={footerLinkClass}>New in</Link>
          <Link to="/#best-sellers" className={footerLinkClass}>Best sellers</Link>
          {combosOn && <Link to="/combos" className={footerLinkClass}>Sets and combos</Link>}
          {footerCategories.map((c) => <Link key={c.slug} to={`/${c.slug}`} className={footerLinkClass}>{c.name}</Link>)}
        </nav>

        <nav aria-label="Help">
          <h2 className={headingClass}>Help</h2>
          <Link to="/track-order" className={footerLinkClass}>Track an order</Link>
          <Link to="/shipping-info" className={footerLinkClass}>Shipping</Link>
          <Link to="/return-exchange-policy" className={footerLinkClass}>Returns</Link>
          <Link to="/faq" className={footerLinkClass}>FAQs</Link>
          <Link to="/contact-us" className={footerLinkClass}>Contact</Link>
          <Link to="/about-us" className={footerLinkClass}>About</Link>
        </nav>

        <nav aria-label="Account and policies" className="col-span-2 grid grid-cols-2 content-start gap-x-6 md:col-span-1 md:block">
          <h2 className={`${headingClass} col-span-2`}>Account and policies</h2>
          <Link to="/profile" className={footerLinkClass}>My account</Link>
          {isWishlistEnabled && <Link to="/wishlist" className={footerLinkClass}>Wishlist</Link>}
          {isWalletEnabled && <Link to="/wallet" className={footerLinkClass}>Wallet</Link>}
          <Link to="/privacy-policy" className={footerLinkClass}>Privacy</Link>
          <Link to="/terms-and-conditions" className={footerLinkClass}>Terms</Link>
          <Link to="/cancellation-refund-policy" className={footerLinkClass}>Refunds</Link>
          <Link to="/shipping-policy" className={footerLinkClass}>Shipping policy</Link>
          {storeSettings?.marketing?.enabled === true && storeSettings?.marketing?.consentRequired === true && (
            <button type="button" onClick={openConsentPreferences} className={footerLinkClass}>Cookie preferences</button>
          )}
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-4 py-6 text-xs text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {store.name}. Developed by <a href="https://www.jdinfotechsolutions.in/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">JD Infotech Solutions</a></p>
          <div className="flex items-center gap-4" aria-label="Payment methods">
            <FaCcVisa size={26} aria-label="Visa" />
            <FaCcMastercard size={26} aria-label="Mastercard" />
            <span className="font-semibold italic">UPI</span>
            <SiRazorpay size={16} aria-label="Razorpay" />
          </div>
        </div>
      </div>
    </footer>
  );
}
