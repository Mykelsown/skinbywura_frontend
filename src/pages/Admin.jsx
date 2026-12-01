import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import * as api from "../lib/api.js";
import { formatNaira } from "../lib/format.js";
import { STATUS_LABEL, STATUSES } from "../lib/orders.js";
import "./Account.css";
import "./Admin.css";

// Owner dashboard: every order with delivery details, status changes, and contact messages.
// The API enforces access (users.is_admin); hiding the page here is only for convenience.
export default function Admin() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState("orders");

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.is_admin) return <Navigate to="/profile" replace />;

  return (
    <div className="section account-page">
      <div className="container">
        <span className="eyebrow">Shop dashboard</span>
        <h1>Orders and messages</h1>
        <div className="admin-tabs" role="tablist">
          <button role="tab" aria-selected={tab === "orders"} className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>
            Orders
          </button>
          <button role="tab" aria-selected={tab === "messages"} className={tab === "messages" ? "active" : ""} onClick={() => setTab("messages")}>
            Messages
          </button>
        </div>
        {tab === "orders" ? <Orders /> : <Messages />}
      </div>
    </div>
  );
}

function Orders() {
  const [filter, setFilter] = useState("pending");
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState({ loading: true, error: "" });
  const [saving, setSaving] = useState(0);

  const load = useCallback(async () => {
    setState({ loading: true, error: "" });
    try {
      setOrders(await api.fetchAdminOrders(filter));
      setState({ loading: false, error: "" });
    } catch (err) {
      setState({ loading: false, error: err.message });
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function changeStatus(order, status) {
    if (status === order.status) return;
    if (status === "cancelled" && !window.confirm(`Cancel order #${order.id}? The customer will be emailed.`)) return;
    setSaving(order.id);
    try {
      const updated = await api.updateOrderStatus(order.id, status);
      setOrders((list) =>
        filter && updated.status !== filter
          ? list.filter((o) => o.id !== order.id)
          : list.map((o) => (o.id === order.id ? updated : o))
      );
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(0);
    }
  }

  return (
    <>
      <div className="admin-toolbar">
        <label htmlFor="admin-filter">Show</label>
        <select id="admin-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All orders</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
        <button className="btn btn-sm btn-outline" onClick={load} disabled={state.loading}>Refresh</button>
      </div>

      {state.error && <p className="account-error" role="alert">{state.error}</p>}
      {!state.loading && !state.error && orders.length === 0 && (
        <p className="account-empty">No orders here.</p>
      )}

      <div className="admin-list">
        {orders.map((o) => (
          <article className="account-card admin-order" key={o.id}>
            <header>
              <div>
                <h3>#{o.id} · {formatNaira(o.total)}</h3>
                <small>{new Date(o.created_at).toLocaleString()}</small>
                {o.payment_status === "paid" && (
                  <span className="badge badge-lime admin-paid">Paid online{o.paid_at ? ` · ${new Date(o.paid_at).toLocaleDateString()}` : ""}</span>
                )}
              </div>
              <select
                aria-label={`Status of order ${o.id}`}
                value={o.status}
                disabled={saving === o.id}
                onChange={(e) => changeStatus(o, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
            </header>
            <div className="admin-order-body">
              <div>
                <h4>Items</h4>
                <ul>
                  {o.items.map((it) => (
                    <li key={it.id}>{it.qty} × {it.name} <span>{formatNaira(it.price * it.qty)}</span></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4>Deliver to</h4>
                <p>
                  {o.ship_name}<br />
                  {o.ship_address}<br />
                  {o.ship_city}, {o.ship_state}<br />
                  <a href={`tel:${o.ship_phone}`}>{o.ship_phone}</a>
                </p>
                {o.notes && <p className="admin-notes">Notes: {o.notes}</p>}
              </div>
              <div>
                <h4>Customer</h4>
                <p>
                  {o.customer_name}<br />
                  <a href={`mailto:${o.customer_email}?subject=${encodeURIComponent(`Your order #${o.id}`)}`}>{o.customer_email}</a>
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="account-empty">Changing a status emails the customer (except moving back to Awaiting confirmation). Showing the latest 200.</p>
    </>
  );
}

function Messages() {
  const [messages, setMessages] = useState([]);
  const [state, setState] = useState({ loading: true, error: "" });

  useEffect(() => {
    api.fetchContactMessages()
      .then((m) => {
        setMessages(m);
        setState({ loading: false, error: "" });
      })
      .catch((err) => setState({ loading: false, error: err.message }));
  }, []);

  if (state.error) return <p className="account-error" role="alert">{state.error}</p>;
  if (!state.loading && messages.length === 0) return <p className="account-empty">No messages yet.</p>;

  return (
    <div className="admin-list">
      {messages.map((m) => (
        <article className="account-card admin-message" key={m.id}>
          <header>
            <div>
              <h3>{m.topic}</h3>
              <small>{new Date(m.created_at).toLocaleString()}</small>
            </div>
            <a className="btn btn-sm btn-outline" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`}>Reply</a>
          </header>
          <p className="admin-from">{m.name} · {m.email}</p>
          <p className="admin-text">{m.message}</p>
        </article>
      ))}
    </div>
  );
}
