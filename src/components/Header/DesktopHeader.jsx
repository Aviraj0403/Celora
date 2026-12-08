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
];

export default function DesktopHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState(null);
  const [showTopBar, setShowTopBar] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const { user } = useAuth();
  const { items: cartItems } = useSelector((state) => state.cart);
  const totalQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);

  const { data: menuItems, isLoading, isError } = useQuery({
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

  const handleProfileClick = () => {
    if (user) navigate("/profile");
    else navigate("/signin?redirect=/profile");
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

  useEffect(() => {
    const handleScroll = () => {
      setShowTopBar(window.scrollY <= lastScrollY || window.scrollY < 20);
      setLastScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const navLinkCls = (isActive) =>
    `relative py-2 text-[14px] font-medium tracking-[0.01em] transition-colors ${
      isActive ? "text-primary-600" : "text-brand-text hover:text-primary-600"
    }`;

  return (
    <header className="relative z-[999] w-full">
      {/* Announcement Strip */}
      <div
        className={`fixed left-0 top-0 z-[999] flex h-[34px] w-full items-center bg-surface-plum px-6 text-[12px] font-medium tracking-[0.04em] text-[#F9EBE7] transition-transform duration-300 ${
          showTopBar ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        <div className="mx-auto flex w-full max-w-[1320px] items-center justify-center gap-3">
          <p className="flex items-center gap-2 whitespace-nowrap">
            <Sparkles size={13} strokeWidth={1.75} className="text-secondary-300" aria-hidden="true" />
            <span>Welcome to Celora — Glow, in your own shade.</span>
          </p>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav
        aria-label="Main navigation"
        className="fixed left-0 z-[998] h-[78px] w-full border-b border-border bg-surface/95 shadow-[0_4px_20px_rgba(42,26,36,0.05)] backdrop-blur-md transition-[top] duration-300"
        style={{ top: showTopBar ? "34px" : "0px" }}
      >
        <div className="mx-auto grid h-full max-w-[1320px] grid-cols-[auto_1fr_auto] items-center gap-6 px-6 lg:px-8">
          <BrandMark />

          <ul className="flex items-center justify-center gap-6 whitespace-nowrap xl:gap-8">
            <li>
              <Link
                to="/"
                className={navLinkCls(location.pathname === "/" && !location.hash)}
              >
                Home
              </Link>
            </li>

            <li
              className="relative"
              onMouseEnter={() => setActiveMenu("shop")}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <Link
                to="/new-products"
                className={`flex items-center gap-1 py-6 ${navLinkCls(location.pathname === "/new-products")}`}
              >
                Shop <ChevronDown size={14} strokeWidth={1.8} className={`transition-transform duration-200 ${activeMenu === "shop" ? "rotate-180" : ""}`} />
              </Link>
              {activeMenu === "shop" && (
                <div className="absolute left-1/2 top-[64px] w-52 -translate-x-1/2 rounded-xl border border-border bg-surface p-1.5 shadow-[0_14px_32px_rgba(42,26,36,0.12)] animate-fadeIn">
                  {shopLinks.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      className="block rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-primary-600"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </li>

            <li
              className="relative"
              onMouseEnter={() => setActiveMenu("categories")}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <button
                type="button"
                aria-expanded={activeMenu === "categories"}
                onClick={() => setActiveMenu(activeMenu === "categories" ? null : "categories")}
                className="flex items-center gap-1 py-6 text-[14px] font-medium tracking-[0.01em] text-brand-text transition-colors hover:text-primary-600"
              >
                Categories <ChevronDown size={14} strokeWidth={1.8} className={`transition-transform duration-200 ${activeMenu === "categories" ? "rotate-180" : ""}`} />
              </button>
              {activeMenu === "categories" && (
                <div className="absolute left-1/2 top-[64px] max-h-[380px] w-64 -translate-x-1/2 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-[0_14px_32px_rgba(42,26,36,0.12)] animate-fadeIn">
                  {isLoading && <p className="px-3.5 py-3 text-xs text-text-muted">Loading categories...</p>}
                  {isError && <p className="px-3.5 py-3 text-xs text-danger-text">Unable to load categories</p>}
                  {!isLoading &&
                    !isError &&
                    menuItems?.map((item) => (
                      <div key={item._id} className="group/category relative">
                        <Link
                          to={`/${item.slug}`}
                          className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-primary-600"
                        >
                          <span>{item.name}</span>
                          {item.subcategories?.length > 0 && (
                            <ChevronDown size={13} className="-rotate-90 text-text-muted" />
                          )}
                        </Link>
                        {item.subcategories?.length > 0 && (
                          <div className="hidden rounded-lg bg-brand-bg/70 py-1 group-hover/category:block">
                            {item.subcategories.map((sub) => (
                              <Link
                                key={sub._id || sub.slug}
                                to={`/${item.slug}/${sub.slug}`}
                                className="block rounded-md py-2 pl-6 pr-3.5 text-[12px] text-text-muted transition-colors hover:text-primary-600"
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

            {combosOn && (
              <li>
                <Link to="/combos" className={navLinkCls(location.pathname === "/combos")}>
                  Combos
                </Link>
              </li>
            )}
            <li>
              <Link to="/#best-sellers" className={navLinkCls(location.hash === "#best-sellers")}>
                Best Sellers
              </Link>
            </li>
            <li>
              <Link to="/about-us" className={navLinkCls(location.pathname === "/about-us")}>
                About
              </Link>
            </li>
            <li>
              <Link to="/contact-us" className={navLinkCls(location.pathname === "/contact-us")}>
                Contact
              </Link>
            </li>
          </ul>

          {/* Utility Icon Actions */}
          <div className="flex items-center justify-end gap-1.5 text-brand-text">
            <button
              type="button"
              onClick={() => navigate("/search")}
              className="grid h-10 w-10 place-items-center rounded-full text-brand-text transition-colors hover:bg-surface-muted hover:text-primary-600"
              aria-label="Search products"
            >
              <Search size={19} strokeWidth={1.75} />
            </button>

            {isWishlistEnabled && (
              <Link
                to="/wishlist"
                className="relative grid h-10 w-10 place-items-center rounded-full text-brand-text transition-colors hover:bg-surface-muted hover:text-primary-600"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.75} />
                {wishlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-surface-plum px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-surface">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            <button
              type="button"
              onClick={handleProfileClick}
              className="grid h-10 w-10 place-items-center rounded-full text-brand-text transition-colors hover:bg-surface-muted hover:text-primary-600"
              aria-label={user ? "Open profile" : "Sign in"}
            >
              <UserRound size={19} strokeWidth={1.75} />
            </button>

            <Link
              to="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-full text-brand-text transition-colors hover:bg-surface-muted hover:text-primary-600"
              aria-label="Shopping bag"
            >
              <ShoppingBag size={20} strokeWidth={1.75} />
              {totalQuantity > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary-600 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-surface">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Fixed Header Spacer */}
      <div className="h-[112px]" />
    </header>
  );
}
