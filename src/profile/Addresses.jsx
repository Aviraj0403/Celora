import React, { useState, useEffect } from "react";
import { MapPin, Plus, Edit2, Trash2, CheckCircle, Phone } from "lucide-react";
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
    return (
      <div className="animate-pulse max-w-5xl">
        <div className="h-8 w-44 rounded bg-surface-muted mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((i) => (
            <div key={i} className="celora-card p-6 space-y-3">
              <div className="h-5 bg-surface-muted rounded w-28" />
              <div className="h-4 bg-surface-muted rounded w-full" />
              <div className="h-4 bg-surface-muted rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-brand-text">My Addresses</h1>
        <button
          onClick={handleAdd}
          className="celora-btn-primary text-xs uppercase tracking-wider"
        >
          <Plus size={16} />
          Add New Address
        </button>
      </div>

      {/* Addresses Grid */}
      {addresses.length === 0 ? (
        <div className="celora-card text-center py-14 px-6">
          <MapPin size={44} strokeWidth={1.4} className="mx-auto text-text-muted mb-3" />
          <p className="font-serif text-xl font-medium text-brand-text mb-1">No addresses saved yet</p>
          <p className="text-text-secondary text-sm mb-5">Save an address for faster delivery at checkout.</p>
          <button
            onClick={handleAdd}
            className="celora-btn-primary text-xs uppercase tracking-wider"
          >
            + Add your first address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {addresses.map((addr) => (
            <div
              key={addr._id || addr.id}
              className={`relative p-5 sm:p-6 rounded-2xl border transition-shadow ${
                addr.isDefault
                  ? "border-primary-600 bg-primary-50/45 shadow-sm"
                  : "celora-card celora-card-interactive"
              }`}
            >
              {/* Default Badge */}
              {addr.isDefault && (
                <div className="absolute -top-2.5 left-4 bg-primary-600 text-white px-3 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1 shadow-xs">
                  <CheckCircle size={12} />
                  Default
                </div>
              )}

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-surface-muted/70 border border-border flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="text-primary-600" size={18} />
                </div>
                <div className="min-w-0">
                  <h2 className="font-sans font-semibold text-base text-brand-text flex items-center gap-2">
                    {addr.addressType || addr.name}
                  </h2>
                  <p className="text-sm text-text-secondary mt-1 leading-relaxed">
                    {addr.flat && `${addr.flat}, `}
                    {addr.street || addr.flat},<br />
                    {addr.landmark && `${addr.landmark}, `}
                    {addr.city}, {addr.state} - {addr.pincode || addr.postalCode}
                    <br />
                    {addr.country}
                  </p>
                  {(addr.phone || addr.phoneNumber) && (
                    <p className="inline-flex items-center gap-1.5 text-text-muted text-xs font-medium mt-2">
                      <Phone size={12} className="text-primary-600" />
                      {addr.phone || addr.phoneNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 mt-5 pt-4 border-t border-border/70">
                <button
                  onClick={() => handleEdit(addr)}
                  className="inline-flex items-center gap-1.5 text-primary-700 hover:bg-primary-50 px-3.5 py-2 rounded-xl border border-primary-200 text-xs font-medium transition-colors"
                >
                  <Edit2 size={13} />
                  Edit
                </button>

                {!addr.isDefault && (
                  <button
                    onClick={() => handleSetDefault(addr._id || addr.id)}
                    className="text-success-text hover:bg-success-bg px-3.5 py-2 rounded-xl border border-success-border transition-colors text-xs font-medium"
                  >
                    Set Default
                  </button>
                )}

                <button
                  onClick={() => handleDelete(addr._id || addr.id)}
                  className="inline-flex items-center gap-1.5 text-danger-text hover:bg-danger-bg px-3.5 py-2 rounded-xl border border-danger-border transition-colors text-xs font-medium"
                >
                  <Trash2 size={13} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Add/Edit */}
      <AddressModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        address={editingAddress}
        onSuccess={handleSaveSuccess}
      />
    </div>
  );
}
