import React, { useState, useEffect } from "react";
import { toast } from '../utils/toast';
import axios from "../utils/Axios"; // Your axios instance

import { getAddress, addAddress, updateAddress, deleteAddress, setDefaultAddress } from "../services/userApi"; // Your API helpers

import AddressModal from "./AddressModal"; // We'll create this next

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  // Fetch addresses on mount
  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/users/getaddresses", { withCredentials: true });
      setAddresses(data.data || []); // Ensure correct response structure
    } catch (err) {
      toast.error("Failed to load addresses");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleAdd = () => {
    setEditingAddress(null); // Reset the editing address for adding a new one
    setIsModalOpen(true); // Open modal for adding a new address
  };

  const handleEdit = (addr) => {
    setEditingAddress(addr); // Set the address to be edited
    setIsModalOpen(true); // Open modal for editing the address
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;

    try {
      await deleteAddress(id);
      toast.success("Address deleted");
      fetchAddresses(); // Re-fetch the addresses after deletion
    } catch (err) {
      toast.error("Failed to delete address");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      toast.success("Default address updated!");
      fetchAddresses(); // Re-fetch the addresses after setting a new default
    } catch (err) {
      toast.error("Failed to set default address");
    }
  };

  const handleSaveSuccess = () => {
    setIsModalOpen(false); // Close modal on successful save
    fetchAddresses(); // Re-fetch the addresses to reflect changes
  };

  // Loading skeleton
  if (loading) {
    return <div className="space-y-3" aria-busy="true">{[1, 2].map((i) => <div key={i} className="h-28 animate-pulse bg-primary-50" />)}</div>;
  }

  const action = "min-h-11 cursor-pointer text-sm underline underline-offset-4";

  return (
    <section>
      <h2 className="text-2xl">Addresses</h2>

      {addresses.length === 0 ? (
        <p className="lede mt-2">You have not saved an address yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-brand-text/10 border-y border-brand-text/10">
          {addresses.map((addr) => (
            <li key={addr._id || addr.id} className="py-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                {addr.addressType || addr.name || "Address"}
                {addr.isDefault && <span className="border border-accent/40 px-2 py-0.5 text-[11px] font-normal uppercase tracking-wider text-accent">Default</span>}
              </p>
              <p className="mt-1.5 text-sm leading-6 text-brand-text/70">
                {[addr.flat, addr.street, addr.landmark].filter(Boolean).join(", ")}
                <br />
                {[addr.city, addr.state].filter(Boolean).join(", ")} {addr.pincode || addr.postalCode}
                {(addr.phone || addr.phoneNumber) && (<><br />{addr.phone || addr.phoneNumber}</>)}
              </p>
              <div className="mt-1 flex flex-wrap gap-x-6">
                <button type="button" onClick={() => handleEdit(addr)} className={action}>Edit</button>
                {!addr.isDefault && <button type="button" onClick={() => handleSetDefault(addr._id || addr.id)} className={action}>Make default</button>}
                <button type="button" onClick={() => handleDelete(addr._id || addr.id)} className={`${action} text-rose-700`}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button type="button" onClick={handleAdd} className="btn btn-line mt-5 w-full sm:w-auto">Add address</button>

      {/* Modal for Add/Edit */}
      <AddressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        address={editingAddress}
        onSuccess={handleSaveSuccess}
      />
    </section>
  );
}
