import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  CircleUserRound,
  Flower2,
  Heart,
  Home,
  LogOut,
  MessageCircle,
  PackageSearch,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  Wallet,
  X,
} from "lucide-react";
import BrandMark from "../BrandMark";

const rowClass =
  "flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-medium text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600";

export default function MobileMenuDrawer({
  open,
  onClose,
  onProfileClick,
  onLogout,
  user,
  categories,
  loading,
  error,
  combosOn,
  wishlistOn,
  walletOn,
}) {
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
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const elements = [
        ...drawerRef.current.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]'),
      ].filter((element) => element.getClientRects().length > 0);
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 768px)");
    const onViewportChange = () => {
      if (desktop.matches) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onViewportChange);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onViewportChange);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [open, onClose]);

  const closeMenu = () => {
    setExpanded(null);
    onClose();
  };

  return (
    <>
      <button
        type="button"
        onClick={closeMenu}
        tabIndex={-1}
        aria-label="Close navigation overlay"
        aria-hidden={!open}
        className={`fixed inset-0 z-[100] bg-surface-plum/50 backdrop-blur-[4px] transition-opacity duration-300 motion-reduce:transition-none ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        id="mobile-navigation-drawer"
        ref={drawerRef}
        role="dialog"
        aria-modal={open ? true : undefined}
        aria-label="Celora navigation"
        aria-hidden={!open}
        inert={!open ? true : undefined}
        onClick={(event) => {
          if (event.target.closest("a")) closeMenu();
        }}
        className={`fixed inset-y-0 left-0 z-[110] flex h-dvh w-[90vw] max-w-[390px] flex-col overflow-hidden rounded-r-3xl bg-surface shadow-[20px_0_60px_rgba(25,17,24,0.22)] transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
          open ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-full opacity-0"
        }`}
      >
        <div className="shrink-0 border-b border-border px-5 pb-4 pt-[max(18px,env(safe-area-inset-top))]">
          <div className="flex items-center justify-between gap-3">
            <BrandMark size="sm" className="w-fit" />
            <button
              ref={closeRef}
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-brand-bg text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600"
            >
              <X size={19} strokeWidth={1.8} />
            </button>
          </div>
          <Link
            to="/search"
            className="mt-4 flex min-h-11 items-center gap-3 rounded-xl border border-border bg-surface-muted/80 px-3.5 text-xs font-medium text-text-muted"
          >
            <Search size={16} strokeWidth={1.9} className="text-primary-600" aria-hidden="true" />
            <span className="flex-1 truncate">Search lipsticks, skincare, scents...</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-6 pt-4">
          <button
            type="button"
            onClick={onProfileClick}
            className="relative isolate flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-2xl bg-surface-plum p-4 text-left text-white"
          >
            <Flower2
              size={110}
              strokeWidth={0.6}
              className="pointer-events-none absolute -right-7 -top-4 -z-10 text-primary-300/15"
              aria-hidden="true"
            />
            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10">
              <CircleUserRound size={23} strokeWidth={1.5} className="text-primary-200" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-serif text-xl font-semibold">
                {user ? `Hi, ${name.split(" ")[0]}` : "Welcome to Celora"}
              </span>
              <span className="mt-0.5 block text-xs text-white/75">
                {user ? "View profile & track orders" : "Sign in or create an account"}
              </span>
            </span>
            <ChevronRight size={17} className="shrink-0 text-primary-200" aria-hidden="true" />
          </button>

          <nav aria-label="Discover collections" className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              to="/new-products"
              className="flex min-h-[70px] flex-col justify-center gap-1.5 rounded-2xl border border-primary-100 bg-primary-50/80 px-3.5 py-3 text-xs font-semibold text-primary-700"
            >
              <Sparkles size={18} strokeWidth={1.7} aria-hidden="true" />
              New Arrivals
            </Link>
            <Link
              to="/#best-sellers"
              className="flex min-h-[70px] flex-col justify-center gap-1.5 rounded-2xl border border-border bg-surface-muted/75 px-3.5 py-3 text-xs font-semibold text-brand-text"
            >
              <PackageSearch size={18} strokeWidth={1.7} className="text-primary-600" aria-hidden="true" />
              Best Sellers
            </Link>
            {combosOn && (
              <Link
                to="/combos"
                className="col-span-2 flex min-h-11 items-center gap-3 rounded-xl border border-border bg-secondary-50 px-3.5 py-2.5 text-xs font-semibold text-brand-text"
              >
                <Tag size={16} strokeWidth={1.8} className="text-secondary-600" aria-hidden="true" />
                <span className="flex-1">Combos &amp; Gift Sets</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )}
          </nav>

          <nav className="mt-5" aria-label="Product categories">
            <div className="mb-2.5 flex items-center gap-3">
              <h2 className="shrink-0 font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-text-muted">
                Shop by Category
              </h2>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </div>
            <ul className="space-y-1">
              {loading && (
                <li className="rounded-xl border border-border p-3.5 text-xs text-text-muted" role="status">
                  Loading beauty categories...
                </li>
              )}
              {error && (
                <li className="rounded-xl bg-danger-bg p-3.5 text-xs text-danger-text">
                  Categories couldn&apos;t load.{" "}
                  <Link to="/new-products" className="underline underline-offset-4">
                    Browse all
                  </Link>
                </li>
              )}
              {!loading && !error && categories.length === 0 && (
                <li className="rounded-xl border border-border p-3.5 text-xs text-text-muted">
                  Explore our beauty essentials.
                </li>
              )}
              {categories.map((item, index) => {
                const key = item._id || item.slug || index;
                const hasChildren = item.subcategories?.length > 0;
                const isOpen = expanded === key;
                const active = location.pathname === `/${item.slug}` || location.pathname.startsWith(`/${item.slug}/`);
                return (
                  <li key={key} className={`overflow-hidden rounded-xl ${isOpen || active ? "bg-primary-50/60" : ""}`}>
                    <button
                      type="button"
                      aria-expanded={hasChildren ? isOpen : undefined}
                      aria-controls={hasChildren ? `drawer-category-${index}` : undefined}
                      className={`flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-semibold transition-colors hover:bg-primary-50 ${
                        active ? "text-primary-600" : "text-brand-text"
                      }`}
                      onClick={() => {
                        if (hasChildren) setExpanded(isOpen ? null : key);
                        else {
                          closeMenu();
                          navigate(`/${item.slug}`);
                        }
                      }}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-primary-100 bg-primary-50 text-primary-600">
                        <Flower2 size={16} strokeWidth={1.6} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 break-words">{item.name}</span>
                      {hasChildren ? (
                        <ChevronDown
                          size={16}
                          className={`shrink-0 text-text-muted transition-transform motion-reduce:transition-none ${
                            isOpen ? "rotate-180 text-primary-600" : ""
                          }`}
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronRight size={15} className="shrink-0 text-text-muted" aria-hidden="true" />
                      )}
                    </button>
                    {isOpen && hasChildren && (
                      <ul id={`drawer-category-${index}`} className="mb-2.5 ml-6 mr-3 border-l border-primary-200 pl-3.5">
                        <li>
                          <Link
                            to={`/${item.slug}`}
                            className="block rounded-md py-2 text-xs font-bold text-primary-600"
                          >
                            All {item.name}
                            <ArrowUpRight size={13} className="ml-1.5 inline" aria-hidden="true" />
                          </Link>
                        </li>
                        {item.subcategories.map((sub) => (
                          <li key={sub._id || sub.slug}>
                            <Link
                              to={`/${item.slug}/${sub.slug}`}
                              className="block rounded-md py-2 text-xs font-medium text-text-secondary hover:text-primary-600"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav aria-label="Your shortcuts" className="mt-5 border-t border-border pt-3.5">
            <Link to="/" className={rowClass} aria-current={location.pathname === "/" ? "page" : undefined}>
              <Home size={17} strokeWidth={1.7} className="text-primary-600" aria-hidden="true" />
              <span className="flex-1">Home</span>
              <ChevronRight size={14} className="text-text-muted" aria-hidden="true" />
            </Link>
            <Link to="/cart" className={rowClass}>
              <ShoppingBag size={17} strokeWidth={1.7} className="text-primary-600" aria-hidden="true" />
              <span className="flex-1">Shopping Bag</span>
              <ChevronRight size={14} className="text-text-muted" aria-hidden="true" />
            </Link>
            {wishlistOn && (
              <Link to="/wishlist" className={rowClass}>
                <Heart size={17} strokeWidth={1.7} className="text-primary-600" aria-hidden="true" />
                <span className="flex-1">Wishlist</span>
                <ChevronRight size={14} className="text-text-muted" aria-hidden="true" />
              </Link>
            )}
            {walletOn && (
              <Link to="/wallet" className={rowClass}>
                <Wallet size={17} strokeWidth={1.7} className="text-primary-600" aria-hidden="true" />
                <span className="flex-1">Wallet</span>
                <ChevronRight size={14} className="text-text-muted" aria-hidden="true" />
              </Link>
            )}
            <Link to="/track-order" className={rowClass}>
              <PackageSearch size={17} strokeWidth={1.7} className="text-primary-600" aria-hidden="true" />
              <span className="flex-1">Track Order</span>
              <ChevronRight size={14} className="text-text-muted" aria-hidden="true" />
            </Link>
          </nav>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-border pt-4 text-xs font-medium text-text-secondary">
            <Link to="/about-us" className="hover:text-primary-600">Our story</Link>
            <Link to="/faq" className="hover:text-primary-600">FAQs</Link>
            <Link to="/shipping-info" className="hover:text-primary-600">Shipping</Link>
          </div>

          {user && (
            <button
              type="button"
              onClick={onLogout}
              className="mt-4 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-danger-border bg-danger-bg/50 text-xs font-semibold text-danger-text transition-colors hover:bg-danger-bg"
            >
              <LogOut size={16} aria-hidden="true" />
              Sign out
            </button>
          )}
        </div>

        <Link
          to="/contact-us"
          className="flex shrink-0 items-center gap-3 border-t border-border bg-brand-bg px-5 pb-[max(14px,env(safe-area-inset-bottom))] pt-3.5 text-sm text-brand-text"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary-200 bg-primary-50 text-primary-600">
            <MessageCircle size={17} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="block text-xs font-semibold">Need beauty help?</span>
            <span className="block text-[11px] text-text-muted">Chat or contact Celora care</span>
          </span>
          <ArrowUpRight size={16} className="text-primary-600" aria-hidden="true" />
        </Link>
      </aside>
    </>
  );
}
