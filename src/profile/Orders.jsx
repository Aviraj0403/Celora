import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Axios from "../utils/Axios";
import { useAuth } from "../context/AuthContext";

const STATUS_STYLE = {
  Pending: "text-amber-700",
  Processing: "text-sky-700",
  Shipped: "text-emerald-700",
  Delivered: "text-emerald-700",
  Cancelled: "text-rose-700",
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
    return <div className="space-y-3" aria-busy="true">{[1, 2].map((i) => <div key={i} className="h-28 animate-pulse bg-primary-50" />)}</div>;
  }

  if (!orders.length) {
    return (
      <section>
        <h2 className="text-2xl">No orders yet</h2>
        <p className="lede mt-2">Once you place an order, you can follow it from here.</p>
        <button type="button" onClick={() => navigate("/new-products")} className="btn btn-solid mt-5">Start shopping</button>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-2xl">Orders</h2>
      <ul className="mt-3 divide-y divide-brand-text/10 border-y border-brand-text/10">
        {orders.map((order) => {
          const mainItem = order.items?.[0];
          const extra = (order.items?.length || 1) - 1;
          const product = mainItem?.product || mainItem?.productId || {};
          const imgUrl = product.pimages?.[0] || product.image || "/placeholder-product.png";
          const shade = mainItem?.selectedVariant?.color;
          const options = [mainItem?.selectedVariant?.size, shade && !/^(default|standard)$/i.test(shade) ? shade : null].filter(Boolean).join(" · ");

          return (
            <li key={order._id} className="py-5">
              <div className="flex justify-between gap-3 text-xs">
                <span className="truncate text-brand-text/55">#{order.orderID || order._id.slice(-10)} · {new Date(order.placedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                <span className={`shrink-0 font-medium ${STATUS_STYLE[order.orderStatus] || ""}`}>{order.orderStatus}</span>
              </div>
              <div className="mt-3 flex gap-4">
                <img src={imgUrl} alt="" className="h-24 w-20 shrink-0 bg-primary-50 object-cover" loading="lazy" decoding="async" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm">{product.name || "Product"}{extra > 0 ? ` and ${extra} more` : ""}</p>
                  {options && <p className="mt-1 text-xs text-brand-text/55">{options}</p>}
                  <p className="mt-1 text-sm font-medium">₹{order.totalAmount?.toLocaleString("en-IN")}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-6">
                <button type="button" onClick={() => navigate(`/order/${order._id}`)} className="text-link cursor-pointer">Track order</button>
                <button type="button" onClick={() => navigate(`/profile/invoice/${order._id}`)} className="text-link cursor-pointer font-normal text-brand-text/65">Invoice</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
