import React, { useEffect, useState } from "react";
import { Download, ChevronRight, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Axios from "../utils/Axios";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLE = {
  Pending: "bg-amber-50 text-amber-600 border-amber-200",
  Processing: "bg-blue-50 text-blue-600 border-blue-200",
  Shipped: "bg-emerald-50 text-emerald-600 border-emerald-200",
  Delivered: "bg-green-50 text-green-600 border-green-200",
  Cancelled: "bg-red-50 text-red-600 border-red-200",
};

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await Axios.get("/orders/myorders");
        setOrders(res.data.orders || []);
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="celora-card p-4 animate-pulse h-28" />
        ))}
      </div>
    );
  }

  if (!orders.length) {
    return (
      <div className="celora-card flex flex-col items-center justify-center gap-3 py-16 px-6 text-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-full bg-primary-50 border border-primary-100 flex items-center justify-center">
          <Package size={24} className="text-primary-600" />
        </div>
        <h2 className="font-serif text-2xl font-medium text-brand-text">No orders yet</h2>
        <p className="text-sm text-text-secondary">Your orders will appear here once you place them.</p>
        <button
          onClick={() => navigate("/")}
          className="mt-2 celora-btn-primary px-6 text-xs uppercase tracking-wider"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-serif text-2xl sm:text-3xl font-medium text-brand-text">My Orders</h1>
        <span className="text-xs font-medium text-text-muted bg-surface border border-border px-3 py-1 rounded-full">
          {orders.length} order{orders.length !== 1 ? "s" : ""}
        </span>
      </div>

      {orders.map((order) => {
        const mainItem = order.items?.[0];
        const extra = (order.items?.length || 1) - 1;
        const product = mainItem?.product || mainItem?.productId || {};
        const imgUrl = product.pimages?.[0] || product.image || "/placeholder-product.png";
        const statusStyle = STATUS_STYLE[order.orderStatus] || "bg-surface-muted text-text-secondary border-border";
        const awb = order.shipping?.shiprocket?.awb_code;
        const courier = order.shipping?.courier?.name || order.shipping?.shiprocket?.courier_name;

        return (
          <div
            key={order._id}
            className="celora-card celora-card-interactive overflow-hidden"
          >
            {/* Order header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface-muted/35">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider">Order</p>
                <p className="text-xs font-mono font-semibold text-brand-text truncate max-w-[180px]">
                  #{order.orderID || order._id.slice(-10)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full border ${statusStyle}`}>
                  {order.orderStatus}
                </span>
              </div>
            </div>

            {/* Product row */}
            <div className="flex items-center gap-3.5 p-4">
              <div className="relative shrink-0">
                <img
                  src={imgUrl}
                  alt={product.name || "Product"}
                  className="w-16 h-16 object-contain rounded-xl border border-border bg-surface-muted/45 p-1"
                  loading="lazy"
                  decoding="async"
                />
                {extra > 0 && (
                  <div className="absolute -bottom-1 -right-1 bg-primary-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-semibold shadow">
                    +{extra}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-brand-text line-clamp-1">{product.name || "Product"}</p>
                {mainItem?.selectedVariant?.size && (
                  <p className="text-xs text-text-muted mt-0.5">
                    {mainItem.selectedVariant.size}
                    {mainItem.selectedVariant.color && !/^(default|standard)$/i.test(mainItem.selectedVariant.color) ? ` · ${mainItem.selectedVariant.color}` : ""}
                  </p>
                )}
                <p className="text-xs text-text-secondary mt-0.5">
                  {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <p className="text-sm font-semibold text-primary-700 mt-1 tabular-nums">₹{order.totalAmount?.toLocaleString()}</p>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex items-center gap-2 px-4 py-3 border-t border-border">
              <button
                onClick={() => navigate(`/profile/invoice/${order._id}`)}
                className="flex items-center gap-1.5 text-xs font-medium text-text-secondary hover:text-primary-600 transition-colors px-3 py-2 rounded-xl hover:bg-surface-muted/70"
              >
                <Download size={13} />
                Invoice
              </button>
              <div className="flex-1" />
              <button
                onClick={() => navigate(`/order/${order._id}`)}
                className="celora-btn-primary py-2 px-4 text-xs"
              >
                Track Order
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
