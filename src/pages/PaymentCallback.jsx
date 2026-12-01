import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { verifyPayment } from "../lib/api.js";
import { formatNaira } from "../lib/format.js";
import "./Auth.css";

// Paystack sends the customer here after checkout (?reference=...). The server asks Paystack
// for the real result; the redirect itself proves nothing.
export default function PaymentCallback() {
  const [params] = useSearchParams();
  const reference = params.get("reference") || params.get("trxref") || "";
  const { user, loading } = useAuth();
  const [state, setState] = useState({ status: "checking", order: null, error: "" });

  useEffect(() => {
    if (loading || !user || !reference) return;
    let alive = true;
    verifyPayment(reference)
      .then((order) => alive && setState({ status: "paid", order, error: "" }))
      .catch((err) => alive && setState({ status: "failed", order: null, error: err.message }));
    return () => {
      alive = false;
    };
  }, [loading, user, reference]);

  let body;
  if (!reference) {
    body = <p className="auth-sub">This page needs a payment reference. Check your orders on your profile.</p>;
  } else if (!loading && !user) {
    body = (
      <p className="auth-sub">
        Please <Link to="/login">sign in</Link> to see your payment. If you paid, it will also show on your profile.
      </p>
    );
  } else if (state.status === "checking") {
    body = <p className="auth-sub">Checking your payment with Paystack...</p>;
  } else if (state.status === "paid") {
    body = (
      <>
        <div className="success-banner" style={{ marginTop: 26 }}>
          Payment received for order #{state.order.id} ({formatNaira(state.order.total)}). A receipt is on its way by email.
        </div>
        <p className="auth-foot"><Link to="/profile">View my orders</Link></p>
      </>
    );
  } else {
    body = (
      <>
        <div className="success-banner" style={{ marginTop: 26, background: "var(--coral)" }}>
          {state.error || "Your payment was not completed."} You have not been charged for this attempt.
        </div>
        <p className="auth-foot">You can try again from <Link to="/profile">your orders</Link>.</p>
      </>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Payment</h1>
        {body}
      </div>
    </div>
  );
}
