import { useState, useEffect } from "react";
import { X, Check, Crown, Gem, Award } from "lucide-react";
import { getPlans, createPaymentOrder, verifyPayment } from "../api/client";
import { useUserAuth } from "../context/UserAuthContext";
import { loadRazorpayScript, openRazorpayCheckout } from "../utils/razorpay";

const planIcons = { silver: Award, gold: Crown, diamond: Gem };
const planStyles = {
  silver: "border-gray-300 bg-gradient-to-b from-gray-50 to-white",
  gold: "border-gold bg-gradient-to-b from-amber-50 to-white ring-2 ring-gold/30",
  diamond: "border-cyan-400 bg-gradient-to-b from-cyan-50 to-white",
};

export default function SubscriptionModal({ open, onClose, onSubscribed, reason }) {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subscribing, setSubscribing] = useState(null);
  const [error, setError] = useState("");
  const { user, updateSubscription } = useUserAuth();

  useEffect(() => {
    if (open) {
      setError("");
      getPlans().then(setPlans).catch(() => {});
    }
  }, [open]);

  if (!open) return null;

  const handleSubscribe = async (plan) => {
    setSubscribing(plan.id);
    setLoading(true);
    setError("");

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error("Failed to load Razorpay. Check your internet connection.");
      }

      const order = await createPaymentOrder(plan.id);

      openRazorpayCheckout({
        order,
        user,
        onSuccess: async (response) => {
          try {
            const result = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planId: plan.id,
            });
            updateSubscription(result.subscription);
            onSubscribed?.(result.subscription);
            onClose();
          } catch (err) {
            setError(err.message || "Payment verification failed.");
          } finally {
            setLoading(false);
            setSubscribing(null);
          }
        },
        onDismiss: (msg) => {
          if (msg) setError(msg);
          setLoading(false);
          setSubscribing(null);
        },
      });
    } catch (err) {
      setError(err.message);
      setLoading(false);
      setSubscribing(null);
    }
  };

  const title =
    reason === "limit_reached"
      ? "View Limit Reached"
      : "Subscribe to View Property Details";

  const subtitle =
    reason === "limit_reached"
      ? "You've used all your property views. Subscribe again to continue."
      : "Choose a plan to access seller contact details.";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-navy/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-sm w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-navy z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-navy">{title}</h2>
            <p className="text-gray-500 mt-2">{subtitle}</p>
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 px-4 py-2 rounded-sm mb-6 text-center">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const Icon = planIcons[plan.id] || Award;
              return (
                <div
                  key={plan.id}
                  className={`border rounded-sm p-6 flex flex-col ${planStyles[plan.id] || ""}`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-navy rounded-sm flex items-center justify-center">
                      <Icon className="w-5 h-5 text-gold" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-semibold text-navy">{plan.name}</h3>
                      {plan.id === "gold" && (
                        <span className="text-[10px] text-gold uppercase tracking-wider font-semibold">
                          Popular
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="font-display text-3xl font-bold text-navy mb-1">
                    ₹{plan.price}
                  </p>
                  <p className="text-gray-400 text-xs mb-5">View {plan.propertyLimit} properties</p>

                  <ul className="space-y-2 mb-6 flex-1">
                    {(plan.features || []).map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                        <Check className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => handleSubscribe(plan)}
                    disabled={loading}
                    className={`w-full py-3 font-semibold text-sm uppercase tracking-wide rounded-sm transition-colors disabled:opacity-50 ${
                      plan.id === "gold"
                        ? "bg-gold text-navy hover:bg-gold-light"
                        : "bg-navy text-white hover:bg-navy-light"
                    }`}
                  >
                    {subscribing === plan.id ? "Opening Razorpay..." : "Pay & Subscribe"}
                  </button>
                </div>
              );
            })}
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            Secure payment powered by Razorpay. Re-subscribe when views are used up.
          </p>
        </div>
      </div>
    </div>
  );
}
