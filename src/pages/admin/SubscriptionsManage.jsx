import { useState, useEffect, useCallback } from "react";
import { CreditCard, Users, Save, RefreshCw, Home } from "lucide-react";
import {
  getSubscriptionLogs,
  getListingPaymentLogs,
  getSubscriptionUsers,
  getPlans,
  updatePlans,
} from "../../api/client";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SubscriptionsManage() {
  const [tab, setTab] = useState("plans");
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [listingLogs, setListingLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, uRes, lRes, llRes] = await Promise.allSettled([
        getPlans(),
        getSubscriptionUsers(),
        getSubscriptionLogs(),
        getListingPaymentLogs(),
      ]);

      if (pRes.status === "fulfilled") setPlans(pRes.value);
      else console.error("Plans:", pRes.reason);

      if (uRes.status === "fulfilled") setUsers(uRes.value);
      else console.error("Users:", uRes.reason);

      if (lRes.status === "fulfilled") setLogs(lRes.value);
      else console.error("Buyer logs:", lRes.reason);

      if (llRes.status === "fulfilled") setListingLogs(llRes.value);
      else console.error("Seller logs:", llRes.reason);

      const failed = [pRes, uRes, lRes, llRes].filter((r) => r.status === "rejected");
      if (failed.length === 4) {
        alert(failed[0].reason?.message || "Could not load subscription data.");
      } else if (failed.length > 0) {
        console.warn(
          "Some subscription data failed to load. Restart the server: npm run dev"
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updatePlan = (id, field, value) => {
    setPlans((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, [field]: field === "price" || field === "propertyLimit" ? Number(value) : value }
          : p
      )
    );
  };

  const handleSavePlans = async () => {
    setSaving(true);
    try {
      const updated = await updatePlans(plans);
      setPlans(updated);
      alert("Plans updated successfully.");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "plans", label: "Subscription Plans", icon: CreditCard },
    { id: "users", label: "Registered Users", icon: Users },
    { id: "logs", label: "Buyer Payments", icon: CreditCard },
    { id: "listing-logs", label: "Seller Payments", icon: Home },
  ];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Subscriptions</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage plans, users, buyer subscriptions, and seller listing payments
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-sm hover:border-gold transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-sm whitespace-nowrap transition-colors ${
              tab === id ? "bg-navy text-white" : "bg-white border border-gray-200 text-navy/70 hover:border-gold"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : tab === "plans" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white border border-gray-100 rounded-sm p-6 space-y-4">
                <h3 className="font-display text-lg font-semibold text-navy capitalize">{plan.name}</h3>
                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    value={plan.price}
                    onChange={(e) => updatePlan(plan.id, "price", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-1">
                    Property View Limit
                  </label>
                  <input
                    type="number"
                    value={plan.propertyLimit}
                    onChange={(e) => updatePlan(plan.id, "propertyLimit", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-sm text-sm"
                    min="1"
                  />
                </div>
                <p className="text-xs text-gray-400">
                  ID: {plan.id} — Users can view {plan.propertyLimit} properties per subscription
                </p>
              </div>
            ))}
          </div>
          <div className="bg-white border border-gray-100 rounded-sm p-6">
            <h3 className="font-semibold text-navy mb-2">Seller Listing Plan</h3>
            <p className="text-sm text-gray-500">
              Property listing fee: <strong className="text-gold">₹199</strong> per property (configured in
              backend). Sellers pay this to publish their property on the website.
            </p>
          </div>
          <button
            onClick={handleSavePlans}
            disabled={saving}
            className="btn-primary flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Plan Changes"}
          </button>
        </div>
      ) : tab === "users" ? (
        <div className="bg-white border border-gray-100 rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-navy">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Email</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Plan</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Views Used</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Remaining</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No registered users yet
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">{u.subscription?.planName || "—"}</td>
                    <td className="px-4 py-3">
                      {u.subscription ? `${u.subscription.viewsUsed}/${u.subscription.viewsLimit}` : "—"}
                    </td>
                    <td className="px-4 py-3">{u.subscription?.remaining ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(u.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : tab === "listing-logs" ? (
        <div className="bg-white border border-gray-100 rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-navy">Seller</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Property</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Amount</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Payment ID</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Property ID</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Date</th>
              </tr>
            </thead>
            <tbody>
              {listingLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No seller listing payments yet
                  </td>
                </tr>
              ) : (
                listingLogs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{log.userName}</p>
                      <p className="text-xs text-gray-400">{log.userEmail}</p>
                    </td>
                    <td className="px-4 py-3">{log.propertyTitle}</td>
                    <td className="px-4 py-3 text-gold font-semibold">₹{log.amount}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 font-mono">
                      {log.razorpayPaymentId || "—"}
                    </td>
                    <td className="px-4 py-3">#{log.propertyId}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(log.listedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-navy">User</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Plan</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Amount</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Payment ID</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Views</th>
                <th className="text-left px-4 py-3 font-semibold text-navy">Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">
                    No buyer subscription payments yet
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{log.userName}</p>
                      <p className="text-xs text-gray-400">{log.userEmail}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{log.planName}</td>
                    <td className="px-4 py-3 text-gold font-semibold">₹{log.amount}</td>
                    <td className="px-4 py-3 text-xs text-gray-500 font-mono">
                      {log.razorpayPaymentId || "—"}
                    </td>
                    <td className="px-4 py-3">{log.propertyLimit} properties</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(log.subscribedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
