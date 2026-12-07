import React from "react";
import { Link } from "react-router-dom";

const services = [
  { title: "Delivery across India", text: "Follow your parcel from our shelf to your door.", to: "/track-order", action: "Track an order" },
  { title: "Returns", text: "Beauty is personal. Know what can come back before you order.", to: "/return-exchange-policy", action: "Read the policy" },
  { title: "Help", text: "Not sure about a shade or a size? Ask us first.", to: "/contact-us", action: "Contact us" },
];

export default function ServiceStrip() {
  return (
    <section className="section" aria-label="Delivery, returns and help">
      <div className="shell grid divide-y divide-brand-text/10 md:grid-cols-3 md:gap-10 md:divide-y-0">
        {services.map((service) => (
          <div key={service.title} className="py-6 first:pt-0 last:pb-0 md:py-0">
            <h2 className="text-2xl">{service.title}</h2>
            <p className="lede mt-2">{service.text}</p>
            <Link to={service.to} className="text-link mt-1">{service.action}</Link>
          </div>
        ))}
      </div>
    </section>
  );
}
