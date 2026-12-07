import React from "react";
import { Link } from "react-router-dom";
import usePageMeta from "../../hooks/usePageMeta";
import { InfoPage, Questions } from "./InfoPage";

const faqs = [
  { q: "How long does delivery take?", a: "Delivery usually takes 3–7 business days depending on your location." },
  { q: "Can I return a product?", a: "Damaged, defective, wrong or expired items are replaced or refunded when reported within 7 days of delivery. For hygiene reasons, opened or used beauty products can't be returned for change of mind, including shade or fragrance preference." },
  { q: "Do you offer Cash on Delivery?", a: "Where Cash on Delivery is available for your order, you will see it as a payment option at checkout." },
  { q: "Should I patch-test a new product?", a: "Yes. Try a small amount on a small area of skin and wait 24 hours before using it more widely. Stop using it if you notice any reaction, and speak to a doctor if it persists." },
  { q: "How can I track my order?", a: "Once shipped, you will receive a tracking link via SMS/Email." },
];

export default function FAQPage() {
  usePageMeta({ title: "FAQs | Celora", description: "Delivery, returns, payment and product questions.", canonical: "/faq" });
  return (
    <InfoPage title="FAQs" intro="Delivery, returns, payment and using your products.">
      <div className="mt-8"><Questions items={faqs} /></div>
      <p className="lede mt-8">Still stuck? <Link to="/contact-us" className="text-link">Contact us</Link></p>
    </InfoPage>
  );
}
