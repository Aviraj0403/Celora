import React from "react";
import { Link } from "react-router-dom";
import useStoreProfile from "../../hooks/useStoreProfile";
import usePageMeta from "../../hooks/usePageMeta";
import { InfoPage, Block, Questions, SupportLines } from "./InfoPage";

const deliveryWindows = [
  ["Local / within city", "1–3 days"],
  ["Within state", "2–5 days"],
  ["Metro cities", "3–6 days"],
  ["Rest of India", "5–9 days"],
  ["Remote areas", "7–12 days"],
];

const questions = [
  { q: "Where can I find my tracking details?", a: "Tracking information is shared via SMS, email or WhatsApp once the courier picks up your order. You can also visit the Track Order page for updates." },
  { q: "How soon will my order be dispatched?", a: "Orders are processed within 1–2 business days, then handed to our courier partner." },
  { q: "What if I need help with my delivery?", a: "Reach us through our Contact page with your order details." },
];

export default function ShippingInfo() {
  const store = useStoreProfile();
  usePageMeta({ title: "Shipping | Celora", description: "Delivery times and shipping charges across India.", canonical: "/shipping-info" });
  return (
    <InfoPage title="Shipping" intro="We deliver across India. Orders are processed in 1–2 business days.">
      <Link to="/track-order" className="btn btn-solid mt-6">Track an order</Link>

      <Block title="Delivery times">
        <table className="w-full text-left">
          <caption className="sr-only">Estimated delivery time by destination</caption>
          <tbody>
            {deliveryWindows.map(([place, time]) => (
              <tr key={place} className="border-b border-brand-text/10 last:border-0">
                <th scope="row" className="py-3 pr-4 font-normal">{place}</th>
                <td className="py-3 text-right font-medium text-brand-text">{time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-sm text-brand-text/60">These are estimates. Your tracking updates show the latest status of your parcel.</p>
      </Block>

      <Block title="Shipping charges">
        <p>Charges, if any, depend on your order and delivery address and are shown at checkout. Any free-shipping offer is displayed on the store.</p>
      </Block>

      <Block title="Common questions">
        <Questions items={questions} />
      </Block>

      <Block title="Need help?">
        <SupportLines store={store} />
        <p><Link to="/return-exchange-policy" className="text-link">Returns and exchanges</Link></p>
      </Block>
    </InfoPage>
  );
}
