import { showDialog } from "../components/ui/index.jsx";
import { errText } from "./saas.jsx";

/** Razorpay Checkout wrapped in a promise: resolves {status: 'success'|'dismissed'}, rejects on failure. */
export function openCheckout(options) {
  return new Promise((resolve) => {
    const rzp = new window.Razorpay({
      ...options,
      theme: { color: "#059669" },
      handler: (resp) => resolve({ status: "success", resp }),
      modal: {
        ondismiss: () => resolve({ status: "dismissed" }),
        confirm_close: true,
      },
    });
    // rzp.on("payment.failed", (resp) =>
    //   reject(
    //     Object.assign(new Error(resp?.error?.description || "Payment failed"), {
    //       reason: resp?.error?.reason,
    //       paymentFailed: true,
    //     }),
    //   ),
    // );
    rzp.open();
  });
}

export function paymentFailedDialog(err, isAE = false) {
  showDialog({
    tone: "error",
    title: "Payment failed ❌",
    message: `${err.message || "The bank declined the payment."}\n\n${
      isAE
        ? "If money was deducted, your bank returns it to your card automatically. Try another card."
        : "If money was deducted, it is refunded automatically in 5–7 days. Try another card or UPI."
    }`,
  });
}

/** Text for a failed checkout start. AED/USD no longer fall back to INR: the server sends a clear message, shown as-is. */
export function checkoutErrorText(err, currency) {
  const text = errText(err);
  if (!currency || currency === "INR" || !err?.response) return text;
  return `${text}\n\nNothing was charged. If this keeps happening, contact us from Support & tickets.`;
}
