import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, Search, X } from "lucide-react";
import BrandMark from "../BrandMark";

const rowClass = "flex min-h-12 items-center text-[15px]";
const smallRow = "flex min-h-11 items-center text-sm text-brand-text/70";

export default function MobileMenuDrawer({ open, onClose, onProfileClick, onLogout, user, categories, loading, error, combosOn, wishlistOn, walletOn }) {
  const drawerRef = useRef(null);
  const closeRef = useRef(null);
  const [expanded, setExpanded] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const name = user?.name || user?.userName || user?.displayName || "My account";

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    const onKeyDown = (event) => {
      if (event.key === "Escape") { event.preventDefault(); onClose(); return; }
      if (event.key !== "Tab") return;
      const elements = [...drawerRef.current.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')].filter(element => element.getClientRects().length > 0);
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onViewportChange = () => { if (desktop.matches) onClose(); };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onViewportChange);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onViewportChange);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  const closeMenu = () => { setExpanded(null); onClose(); };

  return (
    <>
      <button type="button" onClick={closeMenu} tabIndex={-1} aria-label="Close menu overlay" aria-hidden={!open}
        className={`fixed inset-0 z-[100] bg-brand-text/40 transition-opacity duration-300 motion-reduce:transition-none ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside id="mobile-navigation-drawer" ref={drawerRef} role="dialog" aria-modal={open ? true : undefined} aria-label="Menu" aria-hidden={!open} inert={!open ? true : undefined}
        onClick={(event) => { if (event.target.closest("a")) closeMenu(); }}
        className={`fixed inset-y-0 left-0 z-[110] flex h-dvh w-[86vw] max-w-[360px] flex-col bg-brand-bg transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${open ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-full opacity-0"}`}>
        <div className="flex shrink-0 items-center justify-between border-b border-brand-text/10 px-5 pb-2 pt-[max(8px,env(safe-area-inset-top))]">
          <BrandMark size="sm" className="min-h-11 gap-2" />
          <button ref={closeRef} type="button" onClick={closeMenu} aria-label="Close menu" className="-mr-3 grid size-11 cursor-pointer place-items-center"><X size={22} strokeWidth={1.5} /></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(24px,env(safe-area-inset-bottom))]">
          <Link to="/search" className="mt-4 flex h-12 items-center gap-3 border border-brand-text/20 bg-white px-4 text-sm text-brand-text/60"><Search size={18} strokeWidth={1.5} aria-hidden="true" />Search products</Link>

          <nav aria-label="Shop" className="mt-4 divide-y divide-brand-text/10">
            <Link to="/new-products" className={rowClass}>New in</Link>
            <Link to="/#best-sellers" className={rowClass}>Best sellers</Link>
            {combosOn && <Link to="/combos" className={rowClass}>Sets and combos</Link>}
          </nav>

          <nav aria-label="Categories" className="mt-6">
            <h2 className="eyebrow font-sans">Categories</h2>
            <ul className="mt-2 divide-y divide-brand-text/10">
              {loading && <li className={smallRow} role="status">Loading…</li>}
              {error && <li><Link to="/new-products" className={rowClass}>Browse all products</Link></li>}
              {categories.map((item, index) => {
                const key = item._id || item.slug || index;
                const hasChildren = item.subcategories?.length > 0;
                const isOpen = expanded === key;
                const active = location.pathname === `/${item.slug}` || location.pathname.startsWith(`/${item.slug}/`);
                return <li key={key}>
                  <button type="button" aria-expanded={hasChildren ? isOpen : undefined} aria-controls={hasChildren ? `drawer-category-${index}` : undefined}
                    className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 text-left text-[15px] ${active ? "font-medium text-accent" : ""}`}
                    onClick={() => { if (hasChildren) setExpanded(isOpen ? null : key); else { closeMenu(); navigate(`/${item.slug}`); } }}>
                    {item.name}
                    {hasChildren && <ChevronDown size={17} strokeWidth={1.5} className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />}
                  </button>
                  {isOpen && hasChildren && <ul id={`drawer-category-${index}`} className="mb-3 pl-4"><li><Link to={`/${item.slug}`} className={smallRow}>All {item.name}</Link></li>{item.subcategories.map((sub) => <li key={sub._id || sub.slug}><Link to={`/${item.slug}/${sub.slug}`} className={smallRow}>{sub.name}</Link></li>)}</ul>}
                </li>;
              })}
            </ul>
          </nav>

          <nav aria-label="Account and help" className="mt-6 border-t border-brand-text/20 pt-3">
            <button type="button" onClick={onProfileClick} className={`${smallRow} w-full cursor-pointer`}>{user ? `Hi, ${name.split(" ")[0]}` : "Sign in or register"}</button>
            {wishlistOn && <Link to="/wishlist" className={smallRow}>Wishlist</Link>}
            {walletOn && <Link to="/wallet" className={smallRow}>Wallet</Link>}
            <Link to="/track-order" className={smallRow}>Track an order</Link>
            <Link to="/about-us" className={smallRow}>About</Link>
            <Link to="/contact-us" className={smallRow}>Contact</Link>
            {user && <button type="button" onClick={onLogout} className={`${smallRow} w-full cursor-pointer`}>Sign out</button>}
          </nav>
        </div>
      </aside>
    </>
  );
}
