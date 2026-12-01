import { useState } from "react";
import { startPayment } from "../lib/api.js";

// Sends the customer to Paystack's secure checkout for one order.
export default function PayNowButton({ orderId, className = "btn btn-coral", style, children = "Pay now by card" }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true);
    setError("");
    try {
      window.location.assign(await startPayment(orderId));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" className={className} style={style} onClick={pay} disabled={busy}>
        {busy ? "Opening secure checkout..." : children}
      </button>
      {error && <p className="account-error" role="alert">{error}</p>}
    </>
  );
}
