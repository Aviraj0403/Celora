import { createSlice } from "@reduxjs/toolkit";
import { sameCartLine } from "../../utils/cartVariant";

const initialState = {
  items: [],
  totalQuantity: 0,
  totalAmount: 0,
  merged: false,
};

// Normalize cart item
const normalizeItem = (item) => ({
  id: String(item.id || item.productId || ""),
  name: item.name,
  image: item.image,
  price: Number(item.price) || 0,
  quantity: Number(item.quantity) || 1,
  color: item.color || "default",
  size: item.size || "default",
});

// Calculate totals for cart
const calculateTotals = (items) => {
  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return { totalQuantity, totalAmount };
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // ✅ FINAL FIX: Add item - REPLACE quantity for both local and backend
    addItem(state, action) {
      const newItem = normalizeItem(action.payload);
      
      // console.log("📦 CartSlice addItem:", {
      //   newItem,
      //   currentItems: state.items.map(i => ({
      //     id: i.id,
      //     size: i.size,
      //     color: i.color,
      //     qty: i.quantity
      //   }))
      // });

      const existing = state.items.find((i) =>
        sameCartLine(i, newItem.id, newItem.size, newItem.color)
      );

      if (existing) {
        existing.quantity = newItem.quantity;
        if (newItem.color) existing.color = newItem.color;
        if (newItem.size) existing.size = newItem.size;
      } else {
        state.items.push(newItem);
      }

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
    },

    // Update item quantity
    updateItemQuantity(state, action) {
      const { id, size, color, quantity } = action.payload;

      const item = state.items.find((i) => sameCartLine(i, id, size, color));

      if (item) {
        item.quantity = quantity;
      }

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
    },

    // Remove item
    removeItem(state, action) {
      const { id, size, color } = action.payload;

      state.items = state.items.filter((i) => !sameCartLine(i, id, size, color));

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
    },

    // Set cart items (overwrite with backend data)
    setCart(state, action) {
      const incoming = action.payload.items || [];
      state.items = incoming.map(normalizeItem);

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      state.merged = true;
    },

    // Merge cart (merge guest cart with backend)
    mergeCart(state, action) {
      const backendItems = (action.payload.items || []).map(normalizeItem);

      backendItems.forEach((backendItem) => {
        const existing = state.items.find((i) =>
          sameCartLine(i, backendItem.id, backendItem.size, backendItem.color)
        );

        if (existing) {
          // Update quantity with backend value (backend is source of truth after login)
          existing.quantity = backendItem.quantity;
        } else {
          state.items.push(backendItem);
        }
      });

      const totals = calculateTotals(state.items);
      state.totalQuantity = totals.totalQuantity;
      state.totalAmount = totals.totalAmount;
      state.merged = true;
    },

    clearCart(state) {
      state.items = [];
      state.totalQuantity = 0;
      state.totalAmount = 0;
      state.merged = false;
    },
  },
});

export const {
  addItem,
  updateItemQuantity,
  removeItem,
  setCart,
  mergeCart,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
