import React, { useMemo } from 'react';
import { Truck } from 'lucide-react';
import { calculateCartShipping } from '../utils/shippingCalculator';

/**
 * ShippingCalculator Component
 * Displays shipping charges based on cart items (Clean UI - no weight breakdown)
 */
const ShippingCalculator = ({ cartItems = [] }) => {
  const shippingResult = useMemo(() => {
    return calculateCartShipping(cartItems);
  }, [cartItems]);

  const { totalShipping } = shippingResult;

  if (!cartItems.length) {
    return (
      <div className="bg-surface-muted/60 border border-border p-4 rounded-xl">
        <p className="text-sm text-text-secondary">Add items to calculate shipping</p>
      </div>
    );
  }

  return (
    <div className="celora-card p-4">
      <div className="flex justify-between items-center gap-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-brand-text">
          <Truck size={16} className="text-primary-600" />
          Delivery Fee
        </span>
        <span className="font-semibold text-base text-success-text tabular-nums">₹{totalShipping}</span>
      </div>
    </div>
  );
};

export default ShippingCalculator;
