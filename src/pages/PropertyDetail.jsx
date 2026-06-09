import { useState, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import {
  MapPin,
  Maximize,
  BedDouble,
  Bath,
  ArrowLeft,
  Check,
  Send,
  Phone,
  MessageCircle,
  Lock,
  User,
  Building2,
  Mail,
} from "lucide-react";
import { useProperties } from "../context/PropertyContext";
import { useSite } from "../context/SiteContext";
import { useUserAuth } from "../context/UserAuthContext";
import { submitInquiry, unlockProperty } from "../api/client";
import SubscriptionModal from "../components/SubscriptionModal";
import { buildWhatsAppLink, propertyWhatsAppMessage } from "../utils/whatsapp";

export default function PropertyDetail() {
  const { id } = useParams();
  const { getPropertyById } = useProperties();
  const { contact } = useSite();
  const { subscription, updateSubscription } = useUserAuth();
  const property = getPropertyById(id);
  const [activeImage, setActiveImage] = useState(0);
  const [inquiry, setInquiry] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sellerInfo, setSellerInfo] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [unlockLoading, setUnlockLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalReason, setModalReason] = useState("no_subscription");

  useEffect(() => {
    if (!property) return;
    let cancelled = false;

    async function tryUnlock() {
      setUnlockLoading(true);
      const { ok, data } = await unlockProperty(property.id);
      if (cancelled) return;

      if (ok && data.allowed) {
        setSellerInfo(data.sellerInfo);
        setIsOwner(Boolean(data.isOwner));
        updateSubscription(data.subscription);
        setShowModal(false);
      } else {
        setSellerInfo(null);
        setIsOwner(false);
        setModalReason(data.reason || "no_subscription");
        setShowModal(true);
        if (data.subscription) updateSubscription(data.subscription);
      }
      setUnlockLoading(false);
    }

    tryUnlock();
    return () => {
      cancelled = true;
    };
  }, [property?.id, updateSubscription]);

  if (!property) return <Navigate to="/" replace />;

  const handleInquiry = async (e) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      await submitInquiry({
        ...inquiry,
        type: "property",
        propertyId: property.id,
        propertyTitle: property.title,
      });
      setSubmitted(true);
      setInquiry({ name: "", email: "", phone: "", message: "" });
      setTimeout(() => setSubmitted(false), 4000);
    } catch (err) {
      setError(err.message || "Failed to send inquiry.");
    } finally {
      setSending(false);
    }
  };

  const handleSubscribed = async () => {
    const { ok, data } = await unlockProperty(property.id);
    if (ok && data.allowed) {
      setSellerInfo(data.sellerInfo);
      updateSubscription(data.subscription);
    }
  };

  const remaining = subscription?.remaining ?? 0;

  const sellerWhatsAppUrl = sellerInfo?.sellerPhone
    ? buildWhatsAppLink(
        sellerInfo.sellerPhone,
        propertyWhatsAppMessage(property.title, sellerInfo.sellerName)
      )
    : "";

  return (
    <div className="pt-24 pb-16">
      <SubscriptionModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSubscribed={handleSubscribed}
        reason={modalReason}
      />

      <div className="container-custom px-4 sm:px-6 lg:px-8">
        <Link
          to="/#properties"
          className="inline-flex items-center gap-2 text-navy/60 hover:text-gold transition-colors text-sm mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Properties
        </Link>

        {isOwner && (
          <div className="mb-6 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-sm text-sm text-emerald-800">
            <strong>Your Listing</strong> — You can view seller details on your own property without a
            subscription.
          </div>
        )}

        {subscription && !isOwner && (
          <div className="mb-6 px-4 py-3 bg-gold/10 border border-gold/30 rounded-sm text-sm text-navy flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>{subscription.planName}</strong> plan — {remaining} property view
              {remaining !== 1 ? "s" : ""} remaining
            </span>
            {remaining === 0 && (
              <button
                onClick={() => {
                  setModalReason("limit_reached");
                  setShowModal(true);
                }}
                className="text-gold font-semibold hover:underline"
              >
                Subscribe again
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
          <div className="lg:col-span-2 space-y-4">
            <div className="relative overflow-hidden rounded-sm aspect-[16/10] bg-gray-100">
              <img
                src={property.gallery?.[activeImage] || property.image}
                alt={property.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80&auto=format&fit=crop";
                }}
              />
              <div className="absolute top-4 left-4">
                <span className="bg-gold text-navy text-xs font-semibold px-3 py-1 rounded-sm uppercase tracking-wider">
                  {property.type}
                </span>
              </div>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2">
              {property.gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`shrink-0 w-24 h-16 rounded-sm overflow-hidden border-2 transition-colors ${
                    activeImage === i ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="pt-6">
              <h1 className="font-display text-3xl md:text-4xl font-semibold text-navy mb-3">
                {property.title}
              </h1>
              <div className="flex items-center gap-1.5 text-gray-500 mb-6">
                <MapPin className="w-4 h-4 text-gold" />
                {property.location}
              </div>
              <p className="text-gray-600 leading-relaxed mb-8">{property.description}</p>

              <h3 className="font-display text-xl font-semibold text-navy mb-4">Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {property.amenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-2 text-sm text-gray-600">
                    <Check className="w-4 h-4 text-gold shrink-0" />
                    {amenity}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white border border-gray-100 rounded-sm p-6 shadow-sm sticky top-28">
              <p className="font-display text-3xl font-bold text-gold mb-6">{property.price}</p>

              <div className="grid grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="text-center p-3 bg-gray-50 rounded-sm">
                  <Maximize className="w-4 h-4 text-gold mx-auto mb-1" />
                  <p className="text-xs text-gray-500">Area</p>
                  <p className="text-sm font-semibold text-navy">{property.area}</p>
                </div>
                {property.bedrooms > 0 && (
                  <div className="text-center p-3 bg-gray-50 rounded-sm">
                    <BedDouble className="w-4 h-4 text-gold mx-auto mb-1" />
                    <p className="text-xs text-gray-500">Bedrooms</p>
                    <p className="text-sm font-semibold text-navy">{property.bedrooms}</p>
                  </div>
                )}
                {property.bathrooms > 0 && (
                  <div className="text-center p-3 bg-gray-50 rounded-sm">
                    <Bath className="w-4 h-4 text-gold mx-auto mb-1" />
                    <p className="text-xs text-gray-500">Bathrooms</p>
                    <p className="text-sm font-semibold text-navy">{property.bathrooms}</p>
                  </div>
                )}
                <div className="text-center p-3 bg-gray-50 rounded-sm">
                  <p className="text-xs text-gray-500">Category</p>
                  <p className="text-sm font-semibold text-navy">{property.category}</p>
                </div>
              </div>

              <div className="mb-6 pb-6 border-b border-gray-100">
                <h4 className="font-semibold text-navy mb-4 flex items-center gap-2">
                  Seller Details
                  {!sellerInfo && <Lock className="w-4 h-4 text-gray-400" />}
                </h4>

                {unlockLoading ? (
                  <p className="text-gray-400 text-sm">Checking access...</p>
                ) : sellerInfo ? (
                  <div className="space-y-4">
                    {(sellerInfo.sellerName || sellerInfo.sellerPhone || sellerInfo.sellerEmail) && (
                      <div className="p-4 bg-gray-50 rounded-sm space-y-2">
                        <p className="text-xs font-semibold text-gold uppercase tracking-wider flex items-center gap-1">
                          <User className="w-3 h-3" /> Seller
                        </p>
                        {sellerInfo.sellerName && (
                          <p className="text-sm font-medium text-navy">{sellerInfo.sellerName}</p>
                        )}
                        {sellerInfo.sellerPhone && (
                          <a
                            href={`tel:+91${sellerInfo.sellerPhone.replace(/\D/g, "")}`}
                            className="flex items-center gap-2 text-sm text-navy hover:text-gold"
                          >
                            <Phone className="w-4 h-4" />
                            {sellerInfo.sellerPhone}
                          </a>
                        )}
                        {sellerInfo.sellerEmail && (
                          <a
                            href={`mailto:${sellerInfo.sellerEmail}`}
                            className="flex items-center gap-2 text-sm text-navy hover:text-gold"
                          >
                            <Mail className="w-4 h-4" />
                            {sellerInfo.sellerEmail}
                          </a>
                        )}
                      </div>
                    )}
                    {sellerInfo.builderName && (
                      <div className="p-4 bg-gray-50 rounded-sm">
                        <p className="text-xs font-semibold text-gold uppercase tracking-wider flex items-center gap-1 mb-1">
                          <Building2 className="w-3 h-3" /> Builder
                        </p>
                        <p className="text-sm font-medium text-navy">{sellerInfo.builderName}</p>
                      </div>
                    )}
                    {sellerWhatsAppUrl && (
                      <a
                        href={sellerWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#25D366] text-white font-semibold rounded-sm text-sm uppercase tracking-wide hover:bg-[#20bd5a] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        WhatsApp Seller
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="text-center p-5 bg-navy/5 rounded-sm border border-dashed border-navy/20">
                    <Lock className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-4">
                      Subscribe to a plan to view seller contact details.
                    </p>
                    <button
                      onClick={() => setShowModal(true)}
                      className="btn-primary w-full !py-2.5"
                    >
                      View Subscription Plans
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3 mb-8">
                <a href={`tel:+91${contact.phonePrimary}`} className="btn-navy flex items-center gap-2 justify-center">
                  <Phone className="w-4 h-4" />
                  Call Laxmi Estate
                </a>
              </div>

              <h4 className="font-semibold text-navy mb-4">Send Inquiry</h4>
              <form onSubmit={handleInquiry} className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Your name"
                  value={inquiry.name}
                  onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={inquiry.email}
                  onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={inquiry.phone}
                  onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold"
                />
                <textarea
                  rows={3}
                  placeholder="Your message"
                  value={inquiry.message}
                  onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold resize-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-primary w-full flex items-center gap-2 justify-center !py-2.5 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {sending ? "Sending..." : "Submit Inquiry"}
                </button>
                {error && <p className="text-red-600 text-xs text-center">{error}</p>}
                {submitted && (
                  <p className="text-green-600 text-xs text-center">Inquiry sent successfully!</p>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
