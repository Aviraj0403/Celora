import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, HelpCircle } from "lucide-react";

export default function FAQPage() {
  const faqs = [
    {
      q: "How long does delivery take?",
      a: "Delivery usually takes 3–7 business days depending on your location.",
    },
    {
      q: "Can I return a product?",
      a: "Damaged, defective, wrong or expired items are replaced or refunded when reported within 7 days of delivery. For hygiene reasons, opened or used beauty products can't be returned for change of mind, including shade or fragrance preference.",
    },
    {
      q: "Do you offer Cash on Delivery (COD)?",
      a: "Where Cash on Delivery is available for your order, you will see it as a payment option at checkout.",
    },
    {
      q: "Should I patch-test a new product?",
      a: "Yes. Try a small amount on a small area of skin and wait 24 hours before using it more widely. Stop using it if you notice any reaction, and speak to a doctor if it persists.",
    },
    {
      q: "How can I track my order?",
      a: "Once shipped, you will receive a tracking link via SMS/Email.",
    },
  ];

  const [openIndex, setOpenIndex] = useState(null);

  return (
    <section className="bg-brand-bg min-h-[75vh] px-4 py-8 pb-24 md:py-14">
      {/* Header */}
      <div className="text-center mb-8 md:mb-12">
        <p className="celora-eyebrow inline-flex items-center gap-1.5 justify-center mb-1.5">
          <HelpCircle size={13} className="text-primary-600" /> Support
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-brand-text">
          Frequently Asked <span className="italic text-primary-600">Questions</span>
        </h1>
        <p className="text-text-secondary max-w-xl mx-auto text-sm mt-2.5">
          Find quick answers to commonly asked questions about shipping, returns, and shades.
        </p>
      </div>

      {/* FAQ Box */}
      <div className="max-w-3xl mx-auto space-y-3">
        {faqs.map((item, i) => (
          <div
            key={i}
            className="celora-card celora-card-interactive p-4 sm:p-5"
          >
            <button
              className="w-full flex justify-between items-center text-left gap-4"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              <h3 className="font-sans pr-3 text-sm sm:text-base font-semibold text-brand-text">
                {item.q}
              </h3>
              {openIndex === i ? (
                <ChevronUp size={18} className="text-primary-600 shrink-0" />
              ) : (
                <ChevronDown size={18} className="text-text-muted shrink-0" />
              )}
            </button>

            {openIndex === i && (
              <p className="mt-3 text-sm text-text-secondary leading-relaxed border-t border-border pt-3">
                {item.a}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="text-center mt-12">
        <Link to="/contact-us" className="celora-btn-primary px-8 py-3.5 text-xs uppercase tracking-wider">
          Still Need Help? Contact Us
        </Link>
      </div>
    </section>
  );
}
