import React, { useState } from "react";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Orders from "./Orders";
import Support from "./Support";
import Reviews from "./Reviews";
import Addresses from "./Addresses";
import DeleteAccount from "./DeleteAccount";
import SignInPage from "../pages/auth/SignInPage";
import { useProfileTabs } from "../growth/GrowthSlot";

const TABS = [
  { key: "orders", label: "Orders", Component: Orders },
  { key: "addresses", label: "Addresses", Component: Addresses },
  { key: "reviews", label: "Reviews", Component: Reviews },
  { key: "support", label: "Help", Component: Support },
];
const DELETE_TAB = { key: "delete", label: "Delete account", Component: DeleteAccount };

export default function ProfilePage() {
  const { user, logout, loading } = useAuth();
  const [activeKey, setActiveKey] = useState("orders");
  const extraTabs = useProfileTabs(); // growth add-ons (Rewards, Subscriptions, Gift cards...) that are ON for this store
  const tabs = [...TABS, ...extraTabs, DELETE_TAB];

  if (loading) {
    return <div className="shell section min-h-[60vh]" aria-busy="true"><div className="h-9 w-48 animate-pulse bg-primary-50" /></div>;
  }
  if (!user) return <SignInPage />;

  const Active = (tabs.find((tab) => tab.key === activeKey) || TABS[0]).Component;
  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || user.name || user.userName || user.username;

  return (
    <div className="shell min-h-[70vh] pb-14 pt-6 md:pt-12">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="title truncate">{name ? `Hello, ${name}` : "Your account"}</h1>
          <p className="mt-1 truncate text-sm text-brand-text/55">{user.email || user.phoneNumber || user.phone}</p>
        </div>
        <button type="button" onClick={logout} className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm underline underline-offset-4">
          <LogOut size={16} strokeWidth={1.5} aria-hidden="true" /> Sign out
        </button>
      </div>

      <div className="mt-6 md:mt-10 md:grid md:grid-cols-[14rem_1fr] md:gap-12">
        <nav aria-label="Account sections" className="scrollbar-hide -mx-5 flex gap-6 overflow-x-auto border-b border-brand-text/10 px-5 md:mx-0 md:flex-col md:gap-0 md:self-start md:border-b-0 md:px-0">
          {tabs.map((tab) => {
            const active = activeKey === tab.key;
            return (
              <button key={tab.key} type="button" onClick={() => setActiveKey(tab.key)} aria-current={active ? "page" : undefined}
                className={`min-h-12 shrink-0 cursor-pointer whitespace-nowrap border-b-2 text-left text-sm md:border-b-0 md:border-l-2 md:pl-4 ${active ? "border-accent font-medium text-accent" : "border-transparent text-brand-text/60"}`}>
                {tab.label}
              </button>
            );
          })}
        </nav>
        <div className="min-w-0 pt-6 md:pt-0">
          <Active />
        </div>
      </div>
    </div>
  );
}
