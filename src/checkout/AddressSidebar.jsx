import React, { useState, useEffect } from "react";
import { MapPin, X, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import axios from "../utils/Axios"; // Your Axios instance
import { addAddress, updateAddress } from "../services/userApi";
import { checkPincodeServiceability } from "../services/shippingApi";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { toast } from '../utils/toast';
import { useAuth } from "../context/AuthContext";

export default function AddressSidebar({ isOpen, onClose, refreshAddresses, userName, email, address: propAddress, embedded = false }) {
  const { user } = useAuth();
  const [address, setAddress] = useState({
    // name: user?.userName || "",  // Prefill with userName from context
    name: "",
    email: user?.email || "",
    phone: "",
    street: "",
    flat: "",
    landmark: "",
    city: "",
    state: "",
    country: "India",
    pincode: "",
    addressType: "Home",
  });

  const [formMode, setFormMode] = useState("add"); // 'add' or 'edit'


  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        // name: user.userName || "",
        email: user.email || "",
      }));
    }
  }, [user]);

  // If parent passes an address (for edit), populate form
  useEffect(() => {
    if (propAddress) {
      setFormMode("edit");
      // map incoming address fields to our local state shape
      setAddress((prev) => ({
        ...prev,
        name: propAddress.name || propAddress.fullName || prev.name,
        email: propAddress.email || prev.email,
        phone: propAddress.phone || propAddress.phoneNumber || prev.phone,
        street: propAddress.street || propAddress.flat || prev.street,
        flat: propAddress.flat || "",
        landmark: propAddress.landmark || "",
        city: propAddress.city || prev.city,
        state: propAddress.state || prev.state,
        country: propAddress.country || prev.country || "India",
        pincode: propAddress.pincode || propAddress.postalCode || prev.pincode,
        addressType: propAddress.addressType || propAddress.type || prev.addressType,
      }));
      if (propAddress.location && propAddress.location.coordinates) {
        const [lng, lat] = propAddress.location.coordinates;
        setLocation({ lat, lng });
      }
    } else {
      setFormMode("add");
    }
  }, [propAddress]);

  const [location, setLocation] = useState({ lat: null, lng: null });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [pincodeValidation, setPincodeValidation] = useState({
    isValidating: false,
    isValid: null,
    isServiceable: null,
    message: '',
    deliveryInfo: null
  });

  // Function to sync location
  const handleSyncLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });

          try {
            const res = await axios.get(`/map?lat=${latitude}&lon=${longitude}`);
            const data = res.data;
            const components = data.address;
            setAddress((prev) => ({
              ...prev,
              street: data.display_name,
              city: components.city || components.town,
              state: components.state || "",
              country: components.country || "India",
              pincode: components.postcode || "",
            }));
          } catch (err) {
            console.error(err);
            toast.error("Failed to fetch address from location.");
          }
        },
        (error) => {
          toast.error("Unable to fetch location. Please enable GPS.");
          console.error(error);
        }
      );
    } else {
      toast.error("Geolocation not supported by your browser.");
    }
  };

  // Function to handle form data change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field as user types
    setErrors((prev) => ({ ...prev, [name]: "" }));

    // Reset pincode validation when pincode changes
    if (name === 'pincode') {
      setPincodeValidation({
        isValidating: false,
        isValid: null,
        isServiceable: null,
        message: '',
        deliveryInfo: null
      });
    }
  };

  // Function to validate pincode
  const validatePincode = async (pincode) => {
    if (!pincode || pincode.length !== 6) {
      setPincodeValidation({
        isValidating: false,
        isValid: false,
        isServiceable: false,
        message: 'Please enter a valid 6-digit pincode',
        deliveryInfo: null
      });
      return;
    }

    setPincodeValidation(prev => ({ ...prev, isValidating: true }));

    try {
      const { data } = await checkPincodeServiceability(pincode);

      if (data.success) {
        setPincodeValidation({
          isValidating: false,
          isValid: true,
          isServiceable: data.serviceable,
          message: data.message,
          deliveryInfo: data.serviceable ? {
            courierCompanies: data.courier_companies?.length || 0,
            estimatedDelivery: '5-7 business days' // Default estimate
          } : null
        });
      } else {
        setPincodeValidation({
          isValidating: false,
          isValid: false,
          isServiceable: false,
          message: 'Unable to verify pincode',
          deliveryInfo: null
        });
      }
    } catch (error) {
      console.error('Pincode validation error:', error);
      setPincodeValidation({
        isValidating: false,
        isValid: false,
        isServiceable: false,
        message: 'Unable to verify pincode. Please try again.',
        deliveryInfo: null
      });
    }
  };

  // Handle pincode blur event
  const handlePincodeBlur = (e) => {
    const pincode = e.target.value.trim();
    if (pincode && pincode.length === 6) {
      validatePincode(pincode);
    }
  };

  // Function to save the address
  const saveAddress = async (e) => {
    e.preventDefault();
    // Client-side validation
    const newErrors = {};
    // required fields: phone, pincode, street, city
    if (!address.name) newErrors.name = "Name is required";
    if (!address.name) newErrors.name = "Name is required";

    if (!address.phone) newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(address.phone)) newErrors.phone = "Enter a valid 10-digit phone number";

    if (!address.pincode) newErrors.pincode = "Pincode is required";
    else if (!/^\d{6}$/.test(address.pincode)) newErrors.pincode = "Enter a valid 6-digit pincode";
    else if (pincodeValidation.isValid === false) newErrors.pincode = "Invalid pincode";
    else if (pincodeValidation.isServiceable === false) newErrors.pincode = "Delivery not available to this pincode";

    if (!address.street) newErrors.street = "Street address is required";
    if (!address.city) newErrors.city = "Area is required";
    if (!address.state) newErrors.state = "State is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // focus first error field
      const firstField = Object.keys(newErrors)[0];
      const el = document.getElementsByName(firstField)[0];
      if (el) el.focus();
      return;
    }

    setIsLoading(true);

    const addressPayload = {
      ...address,
      location: { type: "Point", coordinates: [location.lng || 0, location.lat || 0] },
    };

    try {
      if (formMode === "edit" && propAddress) {
        const id = propAddress._id || propAddress.id;
        await updateAddress(id, addressPayload);
        toast.success("Address updated");
      } else {
        await addAddress(addressPayload);
        toast.success("Address saved");
      }
      setIsLoading(false);
      onClose(); // Automatically close the sidebar after successful save
      if (refreshAddresses) refreshAddresses();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save address.");
      setIsLoading(false);
    }
  };

  // Return if sidebar is closed
  if (!isOpen) return null;

  const fields = [
    { label: "Name", field: "name", type: "text" },
    { label: "Email", field: "email", type: "email" },
    { label: "Phone Number *", field: "phone", type: "tel", maxLength: 10, required: true },
    { label: "Area *", field: "city", type: "text", required: true },
    { label: "Address *", field: "street", type: "text", required: true },
    // { label: "Flat / House No.", field: "flat", type: "text" },
    // { label: "Landmark (optional)", field: "landmark", type: "text" },
    { label: "Pincode *", field: "pincode", type: "text", maxLength: 6, required: true },
    // { label: "City *", field: "city", type: "text", required: true },
    { label: "State", field: "state", type: "text" },
    // { label: "Country", field: "country", type: "text" },

  ];

  const panel = (
    <div className={`${embedded ? "w-full" : "w-full sm:w-[420px] shadow-2xl border-l border-border"} bg-surface h-full overflow-y-auto relative`}>
      {/* Header Section */}
      {!embedded && (
        <div className="sticky top-0 z-[10000] bg-surface px-6 py-4 flex justify-between items-center border-b border-border">
          <h2 className="font-serif text-xl font-medium text-brand-text">
            {formMode === "edit" ? "Edit Address" : "Add New Address"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close address drawer"
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-brand-text hover:bg-surface-muted transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Content Section */}
      <div className="p-5 sm:p-6">
        {/* Leaflet Map or Location Placeholder */}
        <div className="w-full h-44 rounded-xl overflow-hidden mb-4 border border-border bg-surface-muted/40">
          {location.lat ? (
            <MapContainer center={[location.lat, location.lng]} zoom={16} style={{ width: "100%", height: "100%" }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[location.lat, location.lng]}>
                <Popup>{address.street}</Popup>
              </Marker>
            </MapContainer>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 h-full text-text-muted px-4 text-center">
              <div className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center text-primary-600">
                <MapPin size={18} />
              </div>
              <p className="text-xs">Map will appear here after syncing your location</p>
            </div>
          )}
        </div>

        {/* Sync Button */}
        <button
          type="button"
          onClick={handleSyncLocation}
          className="w-full celora-btn-secondary py-2.5 text-xs uppercase tracking-wider mb-5"
        >
          <MapPin size={14} className="text-primary-600" /> Sync My Location
        </button>

        {/* Address Form */}
        <form onSubmit={saveAddress} className="space-y-4">
          {fields.map(({ label, field, type, maxLength }) => (
            <div key={field}>
              <label htmlFor={`addr-${field}`} className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-1.5">
                {label}
              </label>
              <div className="relative">
                <input
                  id={`addr-${field}`}
                  aria-invalid={errors[field] ? "true" : undefined}
                  aria-describedby={errors[field] ? `addr-${field}-err` : undefined}
                  type={type}
                  name={field}
                  value={address[field]}
                  maxLength={maxLength}
                  onChange={handleChange}
                  onBlur={field === 'pincode' ? handlePincodeBlur : undefined}
                  placeholder={label}
                  className={`celora-input text-sm ${field === 'pincode' ? 'pr-9' : ''} ${errors[field] ? '!border-danger-text focus:!ring-danger-border' : ''}`}
                />

                {/* Pincode validation indicator */}
                {field === 'pincode' && address.pincode && address.pincode.length === 6 && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {pincodeValidation.isValidating ? (
                      <Loader2 size={16} className="animate-spin text-primary-600" />
                    ) : pincodeValidation.isValid === true ? (
                      pincodeValidation.isServiceable ? (
                        <CheckCircle2 size={16} className="text-success-text" />
                      ) : (
                        <XCircle size={16} className="text-danger-text" />
                      )
                    ) : pincodeValidation.isValid === false ? (
                      <XCircle size={16} className="text-danger-text" />
                    ) : null}
                  </div>
                )}
              </div>

              {/* Pincode validation message */}
              {field === 'pincode' && pincodeValidation.message && (
                <div className={`text-xs mt-1 ${pincodeValidation.isServiceable ? 'text-success-text' : 'text-danger-text'}`}>
                  {pincodeValidation.message}
                  {pincodeValidation.deliveryInfo && (
                    <div className="text-[11px] text-text-muted mt-0.5">
                      Estimated delivery: {pincodeValidation.deliveryInfo.estimatedDelivery}
                    </div>
                  )}
                </div>
              )}

              {errors[field] && (
                <p id={`addr-${field}-err`} role="alert" aria-live="polite" className="text-danger-text text-xs mt-1">{errors[field]}</p>
              )}
            </div>
          ))}

          {/* Address Type */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-text-secondary mb-2">Address Type</label>
            <div className="flex gap-5">
              {["Home", "Work", "Other"].map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer text-sm text-brand-text">
                  <input
                    type="radio"
                    name="addressType"
                    checked={address.addressType === type}
                    onChange={() => setAddress({ ...address, addressType: type })}
                    className="accent-primary-600"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full celora-btn-primary py-3 text-xs uppercase tracking-wider mt-2"
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save Address"}
          </button>
        </form>
      </div>
    </div>
  );

  if (embedded) {
    return panel;
  }

  return (
    <div className="fixed inset-0 flex justify-end z-[9999] bg-surface-plum/45 backdrop-blur-xs" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="h-full">
        {panel}
      </div>
    </div>
  );
}
