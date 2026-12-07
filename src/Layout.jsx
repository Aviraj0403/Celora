import React, { Suspense } from "react";
import { Outlet } from "react-router-dom";

import Header from "./components/Header/header.jsx";
import Footer from "./components/Footer/footer.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";
import ProgressBar from "./components/progressbar/ProgressBar.jsx";
import { useWindowContext } from "./context/windowContext.jsx";
import StoreBotWidget from "./components/bots/StoreBotWidget.jsx";
import BrandLoader from "./components/BrandLoader.jsx";
import MarketingProvider from "./marketing/MarketingProvider.jsx";
import GrowthSlot from "./growth/GrowthSlot.jsx";

const Layout = () => {
  const { divRef, progressWidth } = useWindowContext();

  return (
    <div className="flex min-h-screen flex-col bg-brand-bg pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0 max-md:[&:has(.pdp-bar)]:pb-[calc(6.75rem+env(safe-area-inset-bottom))]">
      <GrowthSlot name="layout.top" />
      {/* Header Component */}
      <Header />

      {/* Main content area */}
      <div ref={divRef} className="flex-1 overflow-auto bg-brand-bg">
        {/* Progress Bar (conditionally displayed based on the loading state or some condition) */}
        <ProgressBar progressWidth={progressWidth} />

        {/* Scroll to top functionality for route changes */}
        <ScrollToTop />

        {/* Render the nested routes here */}
      <main className="w-full">

          <Suspense fallback={<BrandLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <GrowthSlot name="layout.beforeFooter" />
      {/* Footer Component */}
      <Footer />

      {/* JD Bot store support widget (renders only if enabled for this tenant) */}
      <StoreBotWidget />

      {/* Meta Pixel + consent banner (renders nothing unless marketing is enabled for this tenant) */}
      <MarketingProvider />
    </div>
  );
};

export default Layout;
