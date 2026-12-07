import React, { useCallback, useEffect, useState } from "react";
import { CircleUserRound, Heart, Home, Menu, Search, ShoppingBag } from "lucide-react";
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
    if (tab === "wishlist") return path === "/wishlist";
    if (tab === "account") return path.startsWith("/profile") || path.startsWith("/signin");
    return false;
  };

  const bottomItemClass = (active) =>
    `flex h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
      active ? "font-medium text-accent" : "text-brand-text/60"
    }`;

  return (
    <div className="w-full bg-brand-bg md:hidden">
      <header className="fixed inset-x-0 top-0 z-[90] border-b border-brand-text/10 bg-brand-bg">
        <div className="grid h-14 grid-cols-[44px_1fr_44px] items-center px-2">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-haspopup="dialog"
            className="grid size-11 cursor-pointer place-items-center"
            aria-label="Open menu"
          >
            <Menu size={22} strokeWidth={1.5} />
          </button>

          <BrandMark size="sm" className="mx-auto min-h-11 justify-center gap-2" />

          <Link to="/cart" className="relative grid size-11 place-items-center" aria-label="Open bag">
            <ShoppingBag size={22} strokeWidth={1.5} />
            {totalQuantity > 0 && (
              <span className="absolute right-0.5 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[11px] font-medium text-white">
                {totalQuantity > 99 ? "99+" : totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </header>

      <div className="h-14" />

      <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-[80] border-t border-brand-text/10 bg-brand-bg pb-[env(safe-area-inset-bottom)]">
        <div className={`mx-auto grid max-w-md ${isWishlistEnabled ? "grid-cols-4" : "grid-cols-3"}`}>
          <Link to="/" className={bottomItemClass(isActive("home"))}>
            <Home size={20} strokeWidth={1.5} />
            <span>Home</span>
          </Link>
          <Link to="/search" className={bottomItemClass(isActive("search"))}>
            <Search size={20} strokeWidth={1.5} />
            <span>Search</span>
          </Link>
          {isWishlistEnabled && (
            <Link to="/wishlist" className={bottomItemClass(isActive("wishlist"))}>
              <Heart size={20} strokeWidth={1.5} />
              <span>Wishlist</span>
            </Link>
          )}
          <button type="button" onClick={handleProfileClick} className={bottomItemClass(isActive("account"))}>
            <CircleUserRound size={20} strokeWidth={1.5} />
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
