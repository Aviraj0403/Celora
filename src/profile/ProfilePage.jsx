import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ShoppingBag, Smile, Star, MapPin, Trash2, LogOut, User } from "lucide-react";
import Details from "./Details";
import Orders from "./Orders";
import Support from "./Support";
import Reviews from "./Reviews";
import Addresses from "./Addresses";
import DeleteAccount from "./DeleteAccount";
import SignInPage from "../pages/auth/SignInPage";
import { useProfileTabs } from "../growth/GrowthSlot";

const TABS = [
  { key: "details", label: "My details", short: "Details", icon: User },
  { key: "orders", label: "Orders", short: "Orders", icon: ShoppingBag },
  { key: "addresses", label: "Addresses", short: "Addresses", icon: MapPin },
  { key: "support", label: "Help & support", short: "Help", icon: Smile },
  { key: "reviews", label: "Reviews", short: "Reviews", icon: Star },
  { key: "delete", label: "Delete Account", short: "Delete", icon: Trash2 },
];

function tabComponent(key, extraTabs = []) {
  const extra = extraTabs.find((t) => t.key === key);
  if (extra) { const C = extra.Component; return <C />; }
  switch (key) {
    case "details": return <Details />;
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
  const name = user.name || "Your account";
  const contact = [user.phoneNumber, user.email].filter(Boolean).join(" · ");
  const navTabs = allTabs.filter((t) => t.key !== "delete");

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Who is signed in */}
      <div className="border-b border-border bg-surface">
        <div className="celora-container flex items-center gap-4 py-5 md:py-7">
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-surface-plum font-serif text-xl font-semibold text-secondary-300 md:h-14 md:w-14"
            aria-hidden="true"
          >
            {name[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-serif text-xl font-medium text-brand-text md:text-2xl">{name}</h1>
            {contact && <p className="truncate text-xs text-text-muted md:text-sm">{contact}</p>}
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border px-3.5 text-xs font-medium text-text-secondary transition-colors hover:border-primary-300 hover:text-primary-600"
          >
            <LogOut size={14} aria-hidden="true" />
            Log out
          </button>
        </div>

        {/* Phones: sections as a scrolling row under the header */}
        <nav aria-label="Account sections" className="md:hidden">
          <div className="flex gap-1 overflow-x-auto px-3 scrollbar-hide">
            {allTabs.map((tab) => {
              const on = activeKey === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveKey(tab.key)}
                  aria-current={on ? "page" : undefined}
                  className={`relative shrink-0 px-3.5 py-3 text-sm font-medium transition-colors ${on ? "text-primary-700" : "text-text-muted"}`}
                >
                  {tab.short}
                  {on && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary-600" />}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <div className="celora-container grid gap-8 py-6 pb-28 md:grid-cols-[220px_minmax(0,1fr)] md:py-10 md:pb-16">
        {/* Desktop: section list beside the content */}
        <aside className="hidden md:block">
          <nav aria-label="Account sections" className="sticky top-[158px] space-y-1">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const on = activeKey === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveKey(tab.key)}
                  aria-current={on ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors ${
                    on ? "bg-primary-50 font-semibold text-primary-700" : "text-text-secondary hover:bg-surface-muted/70 hover:text-brand-text"
                  }`}
                >
                  <Icon size={17} className={on ? "text-primary-600" : "text-text-muted"} aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setActiveKey("delete")}
              className={`mt-4 flex w-full items-center gap-3 rounded-lg px-3.5 py-2 text-left text-xs transition-colors ${
                activeKey === "delete" ? "font-semibold text-danger-text" : "text-text-muted hover:text-danger-text"
              }`}
            >
              <Trash2 size={14} aria-hidden="true" />
              Delete account
            </button>
          </nav>
        </aside>

        <main className="min-w-0" aria-label={activeTab?.label}>
          {tabComponent(activeKey, extraTabs)}
        </main>
      </div>
    </div>
  );
}
