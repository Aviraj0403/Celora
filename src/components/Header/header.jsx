import React from "react";
import DesktopHeader from "./DesktopHeader";
import MobileHeader from "./MobileHeader";

export default function Header() {
  return (
    <>
      {/* Desktop View */}
      <div className="hidden md:block sticky top-0 z-[999]">
        <DesktopHeader />
      </div>

      {/* Mobile View */}
      <div className="block md:hidden sticky top-0 z-[90]">
        <MobileHeader />
      </div>
    </>
  );
}
