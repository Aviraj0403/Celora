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
    <section className="bg-gradient-to-br from-primary-50 to-white min-h-[60vh] px-4 py-8 md:p-12">
      {/* Header */}
      <div className="text-center mb-6 md:mb-12">
        <h1 className="text-3xl md:text-5xl font-bold text-primary-600 mb-2 md:mb-4 flex justify-center items-center gap-2">
          <HelpCircle className="text-primary-500" size={28} /> FAQ
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-lg">
          Find answers to commonly asked questions.
        </p>
      </div>

      {/* FAQ Box */}
      <div className="max-w-3xl mx-auto space-y-3 md:space-y-4">
        {faqs.map((item, i) => (
          <div
            key={i}
            className="bg-brand-bg shadow-sm rounded-xl p-4 md:p-5 border border-primary-100 transition hover:shadow-xl hover:border-primary-300"
          >
            <button
              className="w-full flex justify-between items-center text-left"
              onClick={() => setOpenIndex(openIndex === i ? null : i)}
            >
              <h3 className="pr-3 text-base md:text-xl font-semibold text-brand-text">
                {item.q}
              </h3>
              {openIndex === i ? (
                <ChevronUp className="text-primary-600" />
              ) : (
                <ChevronDown className="text-primary-600" />
              )}
            </button>

            {openIndex === i && (
              <p className="mt-3 text-gray-600 leading-relaxed border-t pt-3">
                {item.a}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <div className="text-center mt-16">
        <Link to="/contact-us" className="inline-block bg-primary-600 hover:bg-primary-700 text-white px-8 py-3 rounded-xl shadow-lg text-lg font-semibold transition">
          Still Need Help?
        </Link>
      </div>
    </section>
  );
}
