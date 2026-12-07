import React from "react";
import useStoreProfile from "../../hooks/useStoreProfile";
import usePageMeta from "../../hooks/usePageMeta";
import { InfoPage, Block, SupportLines } from "./InfoPage";

const returnRules = [
  "Raise a request within 7 days of delivery.",
  "Returns are accepted only for damaged, defective, wrong or expired items.",
  "Opened or used beauty products can't be returned for change of mind, including shade or fragrance preference.",
  "Refunds are issued as store credit or to the original payment method.",
];
const exchangeRules = [
  "Damaged, defective, wrong or expired items can be replaced or refunded.",
  "Exchange requests must be raised within 7 days of delivery.",
  "Your replacement will be shipped once the original item is received.",
];
const steps = [
  "Contact us with your order details and tell us what went wrong.",
  "We review your request and confirm approval within 24–48 hours.",
  "Send the product back if we ask you to. Keep the original item and packaging ready.",
  "Once approved, your refund or replacement is processed within 48 hours.",
];

const list = "list-disc space-y-2 pl-5";

export default function ReturnExchange() {
  const store = useStoreProfile();
  usePageMeta({ title: "Returns and exchanges | Celora", description: "What can be returned, and how to start a request.", canonical: "/return-exchange-policy" });
  return (
    <InfoPage title="Returns and exchanges" intro="You have 7 days from delivery to report a damaged, defective, wrong or expired item.">
      <Block title="Returns"><ul className={list}>{returnRules.map((rule) => <li key={rule}>{rule}</li>)}</ul></Block>
      <Block title="Exchanges"><ul className={list}>{exchangeRules.map((rule) => <li key={rule}>{rule}</li>)}</ul></Block>
      <Block title="How to start"><ol className="list-decimal space-y-2 pl-5">{steps.map((step) => <li key={step}>{step}</li>)}</ol></Block>
      <Block title="Talk to us"><SupportLines store={store} /></Block>
    </InfoPage>
  );
}
