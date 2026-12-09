import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { getMenuCategories } from "../../services/categoryApi";
import { useAuth } from "../../context/AuthContext";
import { getLocalWishlist } from "../../utils/wishlistHelper";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import BrandMark from "../BrandMark";

const shopLinks = [
  { label: "All Products", to: "/new-products" },
  { label: "New Arrivals", to: "/new-products" },
  { label: "Best Sellers", to: "/#best-sellers" },
  { label: "Shop by Category", to: "/#categories" },
];

export default function DesktopHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState(null);
  const [searchInput, setSearchInput] = useState("");
  const [wishlistCount, setWishlistCount] = useState(0);
  const { user } = useAuth();
  const { items: cartItems } = useSelector((state) => state.cart);
  const totalQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);

  const { data: menuItems = [], isLoading, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: getMenuCategories,
  });

  const { data: storeSettings } = useQuery({
    queryKey: ["publicSettings"],
    queryFn: getPublicSettings,
    staleTime: 5 * 60 * 1000,
  });

  const combosOn = useCombosEnabled();
  const isWishlistEnabled = storeSettings?.wishlistEnabled !== false && storeSettings?.modules?.wishlist !== false;

  const firstName = (user?.name || user?.userName || user?.displayName || "").trim().split(" ")[0];

  const handleProfileClick = () => {
    if (user) navigate("/profile");
    else navigate("/signin?redirect=/profile");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/search");
    }
  };

  useEffect(() => {
    const updateCount = () => setWishlistCount(getLocalWishlist().length);
    updateCount();
    window.addEventListener("wishlistUpdated", updateCount);
    return () => window.removeEventListener("wishlistUpdated", updateCount);
  }, []);

  useEffect(() => {
    setActiveMenu(null);
  }, [location.pathname, location.hash]);

  const navLinkCls = (isActive) =>
    `relative py-1.5 text-[13.5px] font-semibold tracking-[0.01em] transition-colors ${
      isActive ? "text-primary-600" : "text-brand-text hover:text-primary-600"
    }`;

  const topCategories = (Array.isArray(menuItems) ? menuItems : []).slice(0, 8);

  return (
    <header className="w-full bg-surface shadow-[0_4px_20px_rgba(25,17,24,0.06)]">
      {/* Top Beauty Promo Strip */}
      <div className="flex h-8 w-full items-center bg-surface-plum px-6 text-[11.5px] font-medium tracking-[0.03em] text-white/95">
        <div className="celora-container flex items-center justify-between gap-4">
          <p className="flex items-center gap-2 whitespace-nowrap">
            <Sparkles size={13} strokeWidth={1.8} className="text-primary-300" aria-hidden="true" />
            <span>BEAUTY BONANZA — Curated skincare, lip shades &amp; everyday essentials</span>
          </p>
          <div className="hidden items-center gap-4 text-[11px] text-white/75 lg:flex">
            <Link to="/track-order" className="hover:text-white transition-colors">Track Order</Link>
            <span className="h-3 w-px bg-white/20" aria-hidden="true" />
            <Link to="/faq" className="hover:text-white transition-colors">Help</Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <nav aria-label="Main navigation" className="border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="celora-container flex h-[68px] items-center justify-between gap-5">
          <div className="flex items-center gap-6 xl:gap-8">
            <BrandMark size="sm" />

            <ul className="flex items-center gap-5 whitespace-nowrap xl:gap-6">
              <li
                className="relative"
                onMouseEnter={() => setActiveMenu("categories")}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <button
                  type="button"
                  aria-expanded={activeMenu === "categories"}
                  onClick={() => setActiveMenu(activeMenu === "categories" ? null : "categories")}
                  className={`flex items-center gap-1 py-5 ${navLinkCls(activeMenu === "categories")}`}
                >
                  Categories <ChevronDown size={14} strokeWidth={2} className={`transition-transform duration-200 ${activeMenu === "categories" ? "rotate-180 text-primary-600" : ""}`} />
                </button>
                {activeMenu === "categories" && (
                  <div className="absolute left-0 top-[56px] max-h-[420px] w-72 overflow-y-auto rounded-2xl border border-border bg-surface p-2 shadow-[0_18px_40px_rgba(25,17,24,0.14)] animate-fadeIn z-50">
                    {isLoading && <p className="px-3.5 py-3 text-xs text-text-muted">Loading categories...</p>}
                    {isError && <p className="px-3.5 py-3 text-xs text-danger-text">Unable to load categories</p>}
                    {!isLoading && !isError && menuItems?.map((item) => (
                      <div key={item._id} className="group/category relative">
                        <Link
                          to={`/${item.slug}`}
                          className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[13px] font-semibold text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600"
                        >
                          <span>{item.name}</span>
                          {item.subcategories?.length > 0 && (
                            <ChevronDown size={13} className="-rotate-90 text-text-muted" />
                          )}
                        </Link>
                        {item.subcategories?.length > 0 && (
                          <div className="hidden rounded-lg bg-surface-muted/65 py-1 group-hover/category:block">
                            {item.subcategories.map((sub) => (
                              <Link
                                key={sub._id || sub.slug}
                                to={`/${item.slug}/${sub.slug}`}
                                className="block rounded-md py-1.5 pl-6 pr-3.5 text-[12px] font-medium text-text-secondary transition-colors hover:text-primary-600"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </li>

              <li
                className="relative"
                onMouseEnter={() => setActiveMenu("shop")}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <Link
                  to="/new-products"
                  className={`flex items-center gap-1 py-5 ${navLinkCls(location.pathname === "/new-products")}`}
                >
                  Shop <ChevronDown size={14} strokeWidth={2} className={`transition-transform duration-200 ${activeMenu === "shop" ? "rotate-180 text-primary-600" : ""}`} />
                </Link>
                {activeMenu === "shop" && (
                  <div className="absolute left-0 top-[56px] w-52 rounded-2xl border border-border bg-surface p-2 shadow-[0_18px_40px_rgba(25,17,24,0.14)] animate-fadeIn z-50">
                    {shopLinks.map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        className="block rounded-xl px-3.5 py-2.5 text-[13px] font-medium text-text-secondary transition-colors hover:bg-primary-50 hover:text-primary-600"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </li>

              <li>
                <Link to="/#best-sellers" className={navLinkCls(location.hash === "#best-sellers")}>
                  Best Sellers
                </Link>
              </li>

              {combosOn && (
                <li>
                  <Link to="/combos" className={navLinkCls(location.pathname === "/combos")}>
                    Combos
                  </Link>
                </li>
              )}

              <li className="hidden xl:block">
                <Link to="/about-us" className={navLinkCls(location.pathname === "/about-us")}>
                  About
                </Link>
              </li>
            </ul>
          </div>

          {/* Inline Nykaa-Style Search Pill */}
          <form onSubmit={handleSearchSubmit} className="hidden flex-1 max-w-[360px] lg:block">
            <label className="relative block">
              <span className="sr-only">Search on Celora</span>
              <Search
                size={16}
                strokeWidth={2}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for lipsticks, serums, scents..."
                className="h-10 w-full rounded-xl border border-border bg-surface-muted/75 pl-10 pr-4 text-[13px] font-medium text-brand-text placeholder:text-text-muted transition-all focus:border-primary-500 focus:bg-surface focus:shadow-[0_0_0_3px_rgba(232,0,113,0.1)] focus:outline-none"
              />
            </label>
          </form>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/search")}
              className="grid h-10 w-10 place-items-center rounded-full text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600 lg:hidden"
              aria-label="Search products"
            >
              <Search size={19} strokeWidth={1.85} />
            </button>

            <button
              type="button"
              onClick={handleProfileClick}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-brand-text transition-colors hover:border-primary-300 hover:bg-primary-50 hover:text-primary-600"
              aria-label={user ? "Open profile" : "Sign in"}
            >
              <UserRound size={15} strokeWidth={1.9} />
              <span className="max-w-[84px] truncate">{user ? firstName || "Account" : "Sign in"}</span>
            </button>

            {isWishlistEnabled && (
              <Link
                to="/wishlist"
                className="relative grid h-10 w-10 place-items-center rounded-full text-brand-text transition-colors hover:bg-primary-50 hover:text-primary-600"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.85} />
                {wishlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-surface-plum px-1 text-[10px] font-bold leading-none text-white ring-2 ring-surface">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            <Link
              to="/cart"
              className={`relative inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-all ${
                totalQuantity > 0
                  ? "bg-primary-600 text-white shadow-[0_4px_12px_rgba(232,0,113,0.24)] hover:bg-primary-700"
                  : "border border-border bg-surface text-brand-text hover:border-primary-300 hover:bg-primary-50 hover:text-primary-600"
              }`}
              aria-label="Shopping bag"
            >
              <ShoppingBag size={17} strokeWidth={1.9} />
              <span>Bag</span>
              {totalQuantity > 0 && (
                <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-white px-1.5 text-[11px] font-bold leading-none text-primary-600">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Beauty Category Ribbon (Desktop) */}
      {topCategories.length > 0 && (
        <div className="hidden border-b border-border bg-surface lg:block">
          <div className="celora-container flex h-10 items-center justify-center gap-6 overflow-x-auto scrollbar-hide">
            {topCategories.map((cat) => {
              const active = location.pathname === `/${cat.slug}` || location.pathname.startsWith(`/${cat.slug}/`);
              return (
                <div
                  key={cat._id}
                  className="group/ribbon relative flex h-full items-center shrink-0"
                >
                  <Link
                    to={`/${cat.slug}`}
                    className={`relative flex h-full items-center text-[12.5px] font-medium transition-colors ${
                      active ? "text-primary-600 font-semibold" : "text-text-secondary hover:text-primary-600"
                    }`}
                  >
                    {cat.name}
                    <span
                      className={`absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-primary-600 transition-transform duration-200 ${
                        active ? "scale-x-100" : "scale-x-0 group-hover/ribbon:scale-x-100"
                      }`}
                    />
                  </Link>

                  {cat.subcategories?.length > 0 && (
                    <div className="pointer-events-none invisible absolute left-0 top-full z-50 min-w-[200px] rounded-b-xl border border-border bg-surface p-1.5 opacity-0 shadow-[0_14px_30px_rgba(25,17,24,0.12)] transition-all duration-150 group-hover/ribbon:pointer-events-auto group-hover/ribbon:visible group-hover/ribbon:opacity-100">
                      <Link
                        to={`/${cat.slug}`}
                        className="block rounded-lg px-3 py-2 text-xs font-semibold text-primary-600 hover:bg-primary-50"
                      >
                        All {cat.name}
                      </Link>
                      {cat.subcategories.map((sub) => (
                        <Link
                          key={sub._id || sub.slug}
                          to={`/${cat.slug}/${sub.slug}`}
                          className="block rounded-lg px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-primary-600"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link
              to="/new-products"
              className="shrink-0 text-[12px] font-semibold text-primary-600 hover:text-primary-700"
            >
              Explore All
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
