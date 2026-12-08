import React, { useCallback, useEffect, useState } from "react";
import { CircleUserRound, Grid2X2, Home, Menu, Search, ShoppingBag, Store } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { getMenuCategories } from "../../services/categoryApi";
import { useAuth } from "../../context/AuthContext";
import useCombosEnabled from "../../hooks/useCombosEnabled";
import { getPublicSettings } from "../../services/settingsApi";
import BrandMark from "../BrandMark";
import MobileMenuDrawer from "./MobileMenuDrawer";

export default function MobileHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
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
    `flex min-w-[52px] flex-col items-center justify-center gap-1 py-0.5 text-[11px] font-medium transition-colors ${
      active ? "text-primary-600" : "text-text-muted hover:text-brand-text"
    }`;

  return (
    <div className="w-full bg-brand-bg md:hidden">
      <header className="fixed inset-x-0 top-0 z-[90] border-b border-border bg-surface/95 shadow-[0_4px_18px_rgba(42,26,36,0.06)] backdrop-blur-md">
        <div className="grid h-16 grid-cols-[44px_1fr_44px] items-center gap-2 px-3">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-brand-bg text-brand-text transition hover:bg-surface-muted active:scale-95"
            aria-label="Open menu"
          >
            <Menu size={20} strokeWidth={1.75} />
          </button>

          <BrandMark size="sm" className="mx-auto min-w-0 justify-center gap-2" />

          <div className="flex items-center justify-end">
            <Link
              to="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-full text-brand-text transition hover:bg-surface-muted active:scale-95"
              aria-label="Open cart"
            >
              <ShoppingBag size={21} strokeWidth={1.75} />
              {totalQuantity > 0 && (
                <span className="absolute right-0 top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary-600 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-surface">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <div className="h-16" />

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-[80] border-t border-border bg-surface/95 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-6px_22px_rgba(42,26,36,0.08)] backdrop-blur-md"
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
            <span>Menu</span>
          </button>

          <Link
            to="/search"
            className="group -mt-6 flex flex-col items-center gap-1 text-[11px] font-semibold text-primary-600"
            aria-label="Search products"
          >
            <span
              className={`grid h-12 w-12 place-items-center rounded-full border-[3px] border-surface shadow-[0_6px_16px_rgba(166,53,87,0.28)] transition active:scale-95 ${
                isActive("search") ? "bg-surface-plum text-white" : "bg-primary-600 text-white"
              }`}
            >
              <Search size={20} strokeWidth={2} />
            </span>
            <span>Search</span>
          </Link>

          <Link to="/new-products" className={bottomItemClass(isActive("shop"))}>
            <Store size={20} strokeWidth={isActive("shop") ? 2.2 : 1.7} />
            <span>Shop</span>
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
