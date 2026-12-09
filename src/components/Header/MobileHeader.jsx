import React, { useCallback, useEffect, useState } from "react";
import { CircleUserRound, Grid2X2, Heart, Home, Menu, Search, ShoppingBag, Store } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { getMenuCategories } from "../../services/categoryApi";
import { useAuth } from "../../context/AuthContext";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import { getLocalWishlist } from "../../utils/wishlistHelper";
import BrandMark from "../BrandMark";
import MobileMenuDrawer from "./MobileMenuDrawer";

export default function MobileHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { items: cartItems } = useSelector((state) => state.cart);

  const totalQuantity = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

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
  const isWalletEnabled = storeSettings?.walletEnabled !== false && storeSettings?.modules?.wallet !== false;
  const isWishlistEnabled = storeSettings?.wishlistEnabled !== false && storeSettings?.modules?.wishlist !== false;

  useEffect(() => {
    const updateWishlist = () => setWishlistCount(getLocalWishlist().length);
    updateWishlist();
    window.addEventListener("wishlistUpdated", updateWishlist);
    return () => window.removeEventListener("wishlistUpdated", updateWishlist);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.key]);

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/signin");
  };

  const handleProfileClick = () => {
    setIsMenuOpen(false);
    if (user) navigate("/profile");
    else navigate("/signin?redirect=/profile");
  };

  const isActive = (tab) => {
    const path = location.pathname;
    if (tab === "home") return path === "/";
    if (tab === "search") return path === "/search";
    if (tab === "shop") return path.startsWith("/new-product");
    if (tab === "account") return path.startsWith("/profile") || path.startsWith("/signin");
    return false;
  };

  const bottomItemClass = (active) =>
    `flex min-w-[52px] flex-col items-center justify-center gap-1 py-0.5 text-[11px] font-semibold transition-colors ${
      active ? "text-primary-600" : "text-text-muted hover:text-brand-text"
    }`;

  return (
    <div className="w-full bg-surface md:hidden">
      <header className="border-b border-border bg-surface/95 shadow-[0_4px_16px_rgba(25,17,24,0.05)] backdrop-blur-md">
        <div className="flex h-14 items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className="grid h-9 w-9 place-items-center rounded-full border border-border bg-brand-bg text-brand-text transition hover:bg-primary-50 hover:text-primary-600 active:scale-95"
            aria-label="Open menu"
          >
            <Menu size={19} strokeWidth={1.85} />
          </button>

          <BrandMark size="sm" className="min-w-0 justify-center" />

          <div className="flex items-center gap-1">
            {isWishlistEnabled && (
              <Link
                to="/wishlist"
                className="relative grid h-9 w-9 place-items-center rounded-full text-brand-text transition hover:bg-primary-50 hover:text-primary-600 active:scale-95"
                aria-label="Wishlist"
              >
                <Heart size={19} strokeWidth={1.85} />
                {wishlistCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-surface-plum px-1 text-[9.5px] font-bold leading-none text-white ring-2 ring-surface">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}

            <Link
              to="/cart"
              className="relative grid h-9 w-9 place-items-center rounded-full text-brand-text transition hover:bg-primary-50 hover:text-primary-600 active:scale-95"
              aria-label="Open bag"
            >
              <ShoppingBag size={20} strokeWidth={1.85} />
              {totalQuantity > 0 && (
                <span className="absolute right-0.5 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-primary-600 px-1 text-[9.5px] font-bold leading-none text-white ring-2 ring-surface">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Tappable Search Pill Bar (Nykaa Mobile Header Style) */}
        {location.pathname !== "/search" && (
          <div className="px-3 pb-2.5">
            <Link
              to="/search"
              className="flex h-9 w-full items-center gap-2.5 rounded-xl border border-border bg-surface-muted/80 px-3.5 text-xs font-medium text-text-muted transition-colors active:bg-primary-50/50"
            >
              <Search size={15} strokeWidth={2} className="text-primary-600 shrink-0" />
              <span className="truncate">Search lipsticks, serums, scents &amp; more...</span>
            </Link>
          </div>
        )}
      </header>

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-[80] border-t border-border bg-surface/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-6px_22px_rgba(25,17,24,0.08)] backdrop-blur-md"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end">
          <Link to="/" className={bottomItemClass(isActive("home"))}>
            <Home size={20} strokeWidth={isActive("home") ? 2.2 : 1.7} />
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className={bottomItemClass(isMenuOpen)}
          >
            <Grid2X2 size={20} strokeWidth={isMenuOpen ? 2.2 : 1.7} />
            <span>Categories</span>
          </button>

          <Link
            to="/search"
            className="group -mt-6 flex flex-col items-center gap-1 text-[11px] font-semibold text-primary-600"
            aria-label="Search products"
          >
            <span
              className={`grid h-12 w-12 place-items-center rounded-full border-[3px] border-surface shadow-[0_6px_16px_rgba(232,0,113,0.3)] transition active:scale-95 ${
                isActive("search") ? "bg-surface-plum text-white" : "bg-primary-600 text-white"
              }`}
            >
              <Search size={20} strokeWidth={2.1} />
            </span>
            <span>Search</span>
          </Link>

          <Link to="/new-products" className={bottomItemClass(isActive("shop"))}>
            <Store size={20} strokeWidth={isActive("shop") ? 2.2 : 1.7} />
            <span>Explore</span>
          </Link>

          <button
            type="button"
            onClick={handleProfileClick}
            className={bottomItemClass(isActive("account"))}
          >
            <CircleUserRound size={20} strokeWidth={isActive("account") ? 2.2 : 1.7} />
            <span>Account</span>
          </button>
        </div>
      </nav>

      <MobileMenuDrawer
        open={isMenuOpen}
        onClose={closeMenu}
        onProfileClick={handleProfileClick}
        onLogout={handleLogout}
        user={user}
        categories={menuItems}
        loading={isLoading}
        error={isError}
        combosOn={combosOn}
        wishlistOn={isWishlistEnabled}
        walletOn={isWalletEnabled}
      />
    </div>
  );
}
