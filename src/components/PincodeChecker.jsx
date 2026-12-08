import React, { useState } from 'react';
import { CheckCircle2, XCircle, MapPin, Loader2 } from 'lucide-react';
import { checkPincodeServiceability } from '../services/shippingApi';
import { toast } from '../utils/toast';

export default function PincodeChecker({ onPincodeValidated }) {
  const [pincode, setPincode] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);

  const validatePincode = async () => {
    if (!pincode || pincode.length !== 6) {
      toast.error('Please enter a valid 6-digit pincode');
      return;
    }

    setIsValidating(true);
    try {
      const { data } = await checkPincodeServiceability(pincode);
      
      setValidationResult({
        pincode,
        serviceable: data.serviceable,
        message: data.message,
        courierCompanies: data.courier_companies?.length || 0
      });

      if (onPincodeValidated) {
        onPincodeValidated(data);
      }

      if (data.serviceable) {
        toast.success(`Delivery available to ${pincode}`);
      } else {
        toast.error(`Delivery not available to ${pincode}`);
      }
    } catch (error) {
      console.error('Pincode validation error:', error);
      toast.error('Unable to validate pincode. Please try again.');
      setValidationResult(null);
    } finally {
      setIsValidating(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPincode(value);
    if (validationResult) {
      setValidationResult(null);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && pincode.length === 6) {
      validatePincode();
    }
  };

  return (
    <div className="celora-card p-4 sm:p-5 max-w-md mx-auto">
      <div className="flex items-center gap-2 mb-3">
        <MapPin size={16} className="text-primary-600" />
        <h3 className="font-sans text-sm font-semibold text-brand-text">Check Delivery Availability</h3>
      </div>
      
      <div className="flex gap-2 mb-3">
        <div className="flex-1 relative">
          <input
            type="text"
            value={pincode}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Enter 6-digit pincode"
            className="celora-input pr-9 text-sm"
            maxLength={6}
          />
          {isValidating && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-600">
              <Loader2 size={16} className="animate-spin" />
            </div>
          )}
        </div>
        
        <button
          onClick={validatePincode}
          disabled={pincode.length !== 6 || isValidating}
          className="celora-btn-primary px-4 py-2 text-xs uppercase tracking-wider shrink-0"
        >
          Check
        </button>
      </div>

      {validationResult && (
        <div className={`p-3 rounded-xl text-xs border ${
          validationResult.serviceable 
            ? 'bg-success-bg border-success-border text-success-text' 
            : 'bg-danger-bg border-danger-border text-danger-text'
        }`}>
          <div className="flex items-center gap-2">
            {validationResult.serviceable ? (
              <CheckCircle2 size={16} className="shrink-0" />
            ) : (
              <XCircle size={16} className="shrink-0" />
            )}
            <span className="font-medium">{validationResult.message}</span>
          </div>
          
          {validationResult.serviceable && (
            <div className="text-[11px] opacity-85 mt-1 pl-6">
              Estimated delivery: 5-7 business days
              {validationResult.courierCompanies > 0 && (
                <span> · {validationResult.courierCompanies} delivery partners available</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
