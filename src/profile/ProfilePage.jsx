import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  ShoppingBag, Smile, Star, User, MapPin, Trash2, LogOut, ChevronRight,
} from "lucide-react";
import Orders from "./Orders";
import Support from "./Support";
import Reviews from "./Reviews";
import Addresses from "./Addresses";
import DeleteAccount from "./DeleteAccount";
import SignInPage from "../pages/auth/SignInPage";
import { useProfileTabs } from "../growth/GrowthSlot";

const TABS = [
  { key: "orders", label: "Orders", short: "Orders", icon: ShoppingBag },
  { key: "addresses", label: "Addresses", short: "Address", icon: MapPin },
  { key: "support", label: "Support", short: "Support", icon: Smile },
  { key: "reviews", label: "Reviews", short: "Reviews", icon: Star },
  { key: "delete", label: "Delete Account", short: "Delete", icon: Trash2 },
];

function tabComponent(key, extraTabs = []) {
  const extra = extraTabs.find((t) => t.key === key);
  if (extra) { const C = extra.Component; return <C />; }
  switch (key) {
    case "orders": return <Orders />;
    case "support": return <Support />;
    case "reviews": return <Reviews />;
    case "addresses": return <Addresses />;
    case "delete": return <DeleteAccount />;
    default: return null;
  }
}

export default function ProfilePage() {
  const { user, logout, loading } = useAuth();
  const [activeKey, setActiveKey] = useState("orders");
  const extraTabs = useProfileTabs(); // growth add-ons (Rewards, Subscriptions, Gift cards...) that are ON for this store
  const allTabs = [...TABS.filter((t) => t.key !== "delete"), ...extraTabs, ...TABS.filter((t) => t.key === "delete")];

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-brand-bg">
        <div className="w-9 h-9 rounded-full border-3 border-primary-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) return <SignInPage />;

  const activeTab = allTabs.find((t) => t.key === activeKey);

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col md:flex-row">

      {/* ── Desktop Sidebar ─────────────────────────────── */}
      <aside className="hidden md:flex flex-col w-64 bg-surface border-r border-border sticky top-[112px] h-[calc(100vh-112px)] shrink-0">
        {/* User info */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-surface-plum flex items-center justify-center text-secondary-300 font-serif font-semibold text-lg shrink-0">
              {(user.name || user.username || "U")[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-brand-text truncate">{user.name || user.username}</p>
              <p className="text-xs text-text-muted truncate">{user.email || user.phone}</p>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto">
          {allTabs.filter(t => t.key !== "delete").map((tab) => {
            const Icon = tab.icon;
            const isActive = activeKey === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveKey(tab.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive
                    ? "bg-primary-50 text-primary-700 border border-primary-200 font-semibold"
                    : "text-text-secondary hover:bg-surface-muted/60 hover:text-brand-text"
                  }`}
              >
                <Icon size={17} className={isActive ? "text-primary-600" : "text-text-muted"} />
                {tab.label}
                {isActive && <ChevronRight size={14} className="ml-auto text-primary-600" />}
              </button>
            );
          })}
        </nav>

        {/* Bottom: logout + delete */}
        <div className="p-3.5 border-t border-border space-y-2">
          <button
            onClick={() => setActiveKey("delete")}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${activeKey === "delete"
                ? "bg-danger-bg text-danger-text border border-danger-border"
                : "text-text-muted hover:text-danger-text hover:bg-danger-bg/60"
              }`}
          >
            <Trash2 size={15} />
            Delete Account
          </button>
          <button
            onClick={logout}
            className="w-full celora-btn-primary py-2.5 text-xs uppercase tracking-wider"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Mobile Header ───────────────────────────────── */}
      <div className="md:hidden bg-surface border-b border-border px-4 py-3 flex items-center justify-between sticky top-16 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-surface-plum flex items-center justify-center text-secondary-300 font-serif font-semibold text-sm">
            {(user.name || user.username || "U")[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-brand-text text-sm truncate max-w-[180px]">{user.name || user.username}</p>
            <p className="text-[11px] text-text-muted">{activeTab?.label}</p>
          </div>
        </div>
        <button
          onClick={logout}
          aria-label="Logout"
          className="flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-primary-600 transition-colors p-1.5"
        >
          <LogOut size={16} />
        </button>
      </div>

      {/* ── Main content ────────────────────────────────── */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 pb-36 md:pb-12 min-w-0">
        {tabComponent(activeKey, extraTabs)}
      </main>

      {/* ── Mobile bottom tab bar ───────────────────────── */}
      <nav aria-label="Account sections" className="md:hidden fixed bottom-[calc(60px+max(8px,env(safe-area-inset-bottom)))] left-0 right-0 z-[70] bg-surface/95 backdrop-blur-md border-t border-border flex items-stretch shadow-[0_-4px_20px_rgba(42,26,36,0.06)]">
        {allTabs.filter(t => t.key !== "delete").map((tab) => {
          const Icon = tab.icon;
          const isActive = activeKey === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveKey(tab.key)}
              className={`relative flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-colors ${isActive ? "text-primary-600" : "text-text-muted"
                }`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.7} />
              <span className="text-[10px] font-semibold leading-none">{tab.short}</span>
              {isActive && (
                <span className="absolute top-0 h-0.5 w-7 bg-primary-600 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

    </div>
  );
}
