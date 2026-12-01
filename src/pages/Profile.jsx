import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { fetchOrders } from "../lib/api.js";
import { formatNaira } from "../lib/format.js";
import { STATUS_LABEL } from "../lib/orders.js";
import { useStoreConfig } from "../lib/storeConfig.js";
import PayNowButton from "../components/PayNowButton.jsx";
import "./Account.css";


export default function Profile() {
  const { user, loading, logout } = useAuth();
  const { wishlist } = useCart();
  const [orders, setOrders] = useState([]);
  const { online_payment: onlinePayment } = useStoreConfig();

  useEffect(() => {
    if (!user) return;

    fetchOrders()
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]));
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="section account-page">
      <div className="container">
        <div className="account-head">
          <div>
            <span className="eyebrow">My account</span>
            <h1>Hi, {user.name || user.email.split("@")[0]} ✦</h1>
          </div>
          <button className="btn btn-outline btn-sm" onClick={logout}>Sign out</button>
        </div>

        <div className="account-grid">
          <div className="account-card">
            <h3>Account details</h3>
            <dl>
              <div><dt>Email</dt><dd>{user.email}</dd></div>
              <div><dt>Member since</dt><dd>{user.created_at ? new Date(user.created_at).toLocaleDateString() : ""}</dd></div>
            </dl>
            <Link to="/settings" className="btn btn-sm" style={{ marginTop: 18 }}>Edit settings</Link>
            {user.is_admin && (
              <Link to="/admin" className="btn btn-sm btn-coral" style={{ marginTop: 18, marginLeft: 10 }}>Shop dashboard</Link>
            )}
          </div>

          <div className="account-card">
            <h3>Wishlist ({wishlist.length})</h3>
            {wishlist.length === 0 ? (
              <p className="account-empty">Tap the heart on any product to save it here.</p>
            ) : (
              <ul className="wishlist-list">
                {wishlist.map((w) => (
                  <li key={w.id}>
                    <span>{w.name}</span>
                    <span>{formatNaira(w.price)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="account-card">
            <h3>Orders</h3>
            {orders.length === 0 ? (
              <>
                <p className="account-empty">No orders yet. Once you check out, they'll show up here.</p>
                <Link to="/products" className="btn btn-sm" style={{ marginTop: 18 }}>Start shopping</Link>
              </>
            ) : (
              <ul className="order-list">
                {orders.map((order) => {
                  const itemCount = (order.items || []).reduce((sum, item) => sum + item.qty, 0);
                  return (
                    <li key={order.id}>
                      <div className="order-row">
                        <strong>#{order.id}</strong>
                        <strong>{formatNaira(order.total)}</strong>
                      </div>
                      <div className="order-row order-meta">
                        <span>{STATUS_LABEL[order.status] || order.status}</span>
                        <span>{new Date(order.created_at).toLocaleDateString()}</span>
                      </div>
                      <small className="order-meta">
                        {itemCount} item{itemCount === 1 ? "" : "s"}
                        {order.payment_status === "paid" && " · Paid by card"}
                      </small>
                      {onlinePayment && order.status === "pending" && order.payment_status !== "paid" && (
                        <PayNowButton orderId={order.id} className="btn btn-sm btn-coral" style={{ marginTop: 8 }}>
                          Pay now
                        </PayNowButton>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
