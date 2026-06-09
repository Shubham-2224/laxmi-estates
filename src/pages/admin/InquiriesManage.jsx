import { useState, useEffect, useCallback } from "react";
import {
  Mail,
  MailOpen,
  Trash2,
  Phone,
  User,
  Building2,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import * as api from "../../api/client";

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function InquiriesManage() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getInquiries();
      setInquiries(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const unreadCount = inquiries.filter((i) => !i.read).length;

  const filtered = inquiries.filter((i) => {
    if (filter === "unread") return !i.read;
    if (filter === "contact") return i.type === "contact";
    if (filter === "property") return i.type === "property";
    if (filter === "sell") return i.type === "sell";
    return true;
  });

  const handleMarkRead = async (id) => {
    try {
      const updated = await api.markInquiryRead(id);
      setInquiries((prev) => prev.map((i) => (i.id === id ? updated : i)));
      if (selected?.id === id) setSelected(updated);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this message permanently?")) return;
    try {
      await api.deleteInquiry(id);
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const openMessage = async (inquiry) => {
    setSelected(inquiry);
    if (!inquiry.read) await handleMarkRead(inquiry.id);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Messages & Inquiries</h1>
          <p className="text-gray-500 text-sm mt-1">
            Contact form submissions and property inquiries from visitors
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-sm text-sm text-gray-600 hover:border-gold transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-6">
        {[
          { key: "all", label: "All Messages", count: inquiries.length },
          { key: "unread", label: "Unread", count: unreadCount },
          {
            key: "contact",
            label: "Contact Form",
            count: inquiries.filter((i) => i.type === "contact").length,
          },
          {
            key: "property",
            label: "Property Inquiries",
            count: inquiries.filter((i) => i.type === "property").length,
          },
          {
            key: "sell",
            label: "Sell Requests",
            count: inquiries.filter((i) => i.type === "sell").length,
          },
        ].map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`p-4 rounded-sm border text-left transition-colors ${
              filter === key
                ? "border-gold bg-gold/5"
                : "border-gray-100 bg-white hover:border-gray-200"
            }`}
          >
            <p className="text-2xl font-bold text-navy">{count}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Message list */}
        <div className="lg:col-span-2 bg-white border border-gray-100 rounded-sm overflow-hidden">
          {loading ? (
            <p className="p-8 text-center text-gray-400">Loading messages...</p>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No messages yet</p>
              <p className="text-gray-300 text-xs mt-1">
                Messages from the contact form and property inquiries will appear here
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-[600px] overflow-y-auto">
              {filtered.map((inquiry) => (
                <button
                  key={inquiry.id}
                  onClick={() => openMessage(inquiry)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                    selected?.id === inquiry.id ? "bg-gold/5 border-l-2 border-l-gold" : ""
                  } ${!inquiry.read ? "bg-blue-50/30" : ""}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {!inquiry.read ? (
                        <Mail className="w-4 h-4 text-gold shrink-0" />
                      ) : (
                        <MailOpen className="w-4 h-4 text-gray-300 shrink-0" />
                      )}
                      <span className={`font-medium text-sm truncate ${!inquiry.read ? "text-navy" : "text-gray-600"}`}>
                        {inquiry.name}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-400 shrink-0">
                      {formatDate(inquiry.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 ml-6">
                    {inquiry.type === "property"
                      ? "Property Inquiry"
                      : inquiry.type === "sell"
                        ? "Sell Property Request"
                        : "Contact Form"}
                    {inquiry.propertyTitle && ` · ${inquiry.propertyTitle}`}
                  </p>
                  <p className="text-xs text-gray-500 mt-1 ml-6 line-clamp-1">
                    {inquiry.message || "No message"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message detail */}
        <div className="lg:col-span-3 bg-white border border-gray-100 rounded-sm p-6">
          {!selected ? (
            <div className="h-full flex flex-col items-center justify-center py-16 text-gray-300">
              <MessageSquare className="w-12 h-12 mb-3" />
              <p className="text-sm">Select a message to view details</p>
            </div>
          ) : (
            <div>
              <div className="flex items-start justify-between mb-6">
                <div>
                  <span
                    className={`inline-block text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm mb-2 ${
                      selected.type === "property"
                        ? "bg-navy text-white"
                        : selected.type === "sell"
                          ? "bg-emerald-600 text-white"
                          : "bg-gold/20 text-navy"
                    }`}
                  >
                    {selected.type === "property"
                      ? "Property Inquiry"
                      : selected.type === "sell"
                        ? "Sell Property Request"
                        : "Contact Message"}
                  </span>
                  <h2 className="font-display text-xl font-semibold text-navy">{selected.name}</h2>
                  <p className="text-gray-400 text-xs mt-1">{formatDate(selected.createdAt)}</p>
                </div>
                <button
                  onClick={() => handleDelete(selected.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-sm">
                  <User className="w-4 h-4 text-gold" />
                  <div>
                    <p className="text-xs text-gray-400">Name</p>
                    <p className="text-sm text-navy font-medium">{selected.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-sm">
                  <Mail className="w-4 h-4 text-gold" />
                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <a href={`mailto:${selected.email}`} className="text-sm text-navy hover:text-gold">
                      {selected.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-sm">
                  <Phone className="w-4 h-4 text-gold" />
                  <div>
                    <p className="text-xs text-gray-400">Phone</p>
                    <a href={`tel:${selected.phone}`} className="text-sm text-navy hover:text-gold">
                      {selected.phone}
                    </a>
                  </div>
                </div>
                {selected.propertyTitle && (
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-sm">
                    <Building2 className="w-4 h-4 text-gold" />
                    <div>
                      <p className="text-xs text-gray-400">Property</p>
                      <p className="text-sm text-navy font-medium">{selected.propertyTitle}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-5">
                <p className="text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                  Message
                </p>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {selected.message || "No message provided."}
                </p>
              </div>

              <div className="flex gap-3 mt-6 pt-5 border-t border-gray-100">
                <a
                  href={`tel:${selected.phone}`}
                  className="btn-navy flex-1 flex items-center justify-center gap-2 !py-2.5 !text-xs"
                >
                  <Phone className="w-4 h-4" />
                  Call
                </a>
                <a
                  href={`mailto:${selected.email}?subject=Re: Laxmi Estate Inquiry`}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 !py-2.5 !text-xs"
                >
                  <Mail className="w-4 h-4" />
                  Reply via Email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
