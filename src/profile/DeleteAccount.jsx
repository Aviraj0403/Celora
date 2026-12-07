import React from "react";
import { Link } from "react-router-dom";
import useStoreProfile from "../hooks/useStoreProfile";

// There is no self-service delete endpoint, so this sends a real request to the store instead of a button that did nothing.
export default function DeleteAccount() {
  const { supportEmail } = useStoreProfile();

  return (
    <section>
      <h2 className="text-2xl">Delete your account</h2>
      <p className="lede mt-2">Ask us to delete your account and personal data. Records we must keep by law, such as invoices, are retained.</p>
      <div className="mt-6">
        {supportEmail
          ? <a href={`mailto:${supportEmail}?subject=${encodeURIComponent("Delete my account")}`} className="btn btn-line">Email a deletion request</a>
          : <Link to="/contact-us" className="btn btn-line">Contact us to delete it</Link>}
      </div>
    </section>
  );
}
