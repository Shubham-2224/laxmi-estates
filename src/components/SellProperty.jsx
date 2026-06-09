import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { Home, CreditCard, Phone, CheckCircle, Upload, ExternalLink, Plus, X } from "lucide-react";
import { useInView } from "../hooks/useInView";
import { useSite } from "../context/SiteContext";
import { useUserAuth } from "../context/UserAuthContext";
import { useProperties } from "../context/PropertyContext";
import {
  createListingOrder,
  verifyListingPayment,
  uploadListingImages,
} from "../api/client";
import { loadRazorpayScript, openRazorpayCheckout } from "../utils/razorpay";
import { validateImageFile } from "../utils/imageUpload";
import { PROPERTY_TYPES, PROPERTY_CATEGORIES } from "../data/admin";

const LISTING_FEE = 199;
const MAX_GALLERY_IMAGES = 20;

const inputClass =
  "w-full px-4 py-3 border border-gray-200 rounded-sm text-sm text-navy focus:border-gold transition-colors";

const emptyForm = {
  title: "",
  price: "",
  location: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  type: "Residential",
  category: "Residential Properties",
  builderName: "",
  description: "",
  amenities: "",
};

function newGalleryItem(file) {
  return { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file, preview: URL.createObjectURL(file) };
}

export default function SellProperty() {
  const { contact } = useSite();
  const { user, isLoggedIn } = useUserAuth();
  const { refresh } = useProperties();
  const [ref, isInView] = useInView();
  const [form, setForm] = useState(emptyForm);
  const [galleryItems, setGalleryItems] = useState([]);
  const galleryInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [published, setPublished] = useState(null);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const clearGallery = () => {
    galleryItems.forEach((item) => URL.revokeObjectURL(item.preview));
    setGalleryItems([]);
  };

  const handleGalleryAdd = (fileList) => {
    if (!fileList?.length) return;
    const files = Array.from(fileList);

    if (galleryItems.length + files.length > MAX_GALLERY_IMAGES) {
      setError(`You can upload up to ${MAX_GALLERY_IMAGES} images.`);
      return;
    }

    for (const file of files) {
      const validationError = validateImageFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setError("");
    setGalleryItems((prev) => [...prev, ...files.map(newGalleryItem)]);
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const removeGalleryImage = (id) => {
    setGalleryItems((prev) => {
      const item = prev.find((g) => g.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((g) => g.id !== id);
    });
  };

  const buildPayload = async () => {
    let gallery = [];
    if (galleryItems.length > 0) {
      const { urls } = await uploadListingImages(galleryItems.map((g) => g.file));
      gallery = urls;
    }
    return {
      ...form,
      bedrooms: Number(form.bedrooms) || 0,
      bathrooms: Number(form.bathrooms) || 0,
      image: gallery[0] || "",
      gallery,
      amenities: form.amenities,
    };
  };

  const handlePayAndList = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return;

    setLoading(true);
    setError("");
    setPublished(null);

    try {
      setError("Uploading photos...");
      const payload = await buildPayload();
      setError("");
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) throw new Error("Failed to load Razorpay.");

      const order = await createListingOrder(payload);

      openRazorpayCheckout({
        order: {
          ...order,
          planName: `List Property — ₹${LISTING_FEE}`,
        },
        user,
        onSuccess: async (response) => {
          try {
            const result = await verifyListingPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              pendingListingId: order.pendingListingId,
            });
            await refresh();
            setPublished(result.property);
            setForm(emptyForm);
            clearGallery();
          } catch (err) {
            setError(err.message || "Payment succeeded but listing failed. Contact support.");
          } finally {
            setLoading(false);
          }
        },
        onDismiss: (msg) => {
          if (msg) setError(msg);
          setLoading(false);
        },
      });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <section id="sell-property" className="section-padding bg-navy text-white" ref={ref}>
      <div className="container-custom">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <div
            className={`transition-all duration-700 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}
          >
            <p className="text-gold font-medium tracking-[0.2em] uppercase text-xs mb-3">
              List With Us
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold mb-5">
              Sell Your Property
            </h2>
            <p className="text-white/70 leading-relaxed mb-6">
              Pay a one-time fee of <strong className="text-gold">₹{LISTING_FEE}</strong> to list
              your property on Laxmi Estate. Your listing appears instantly in All Properties for
              thousands of buyers to view.
            </p>
            <ul className="space-y-4 mb-8">
              {[
                "Instant listing on the website",
                "Reach verified buyers across Sambhaji Nagar",
                "Your contact shown to subscribed buyers",
                "Secure payment via Razorpay",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-white/80 text-sm">
                  <CheckCircle className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={`tel:+91${contact.phonePrimary}`}
              className="inline-flex items-center gap-2 text-gold font-semibold hover:text-gold-light transition-colors"
            >
              <Phone className="w-4 h-4" />
              Need help? Call {contact.phonePrimaryDisplay}
            </a>
          </div>

          <div
            className={`transition-all duration-700 ${isInView ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}
          >
            {!isLoggedIn ? (
              <div className="bg-white rounded-sm p-8 shadow-xl text-center">
                <Home className="w-12 h-12 text-gold mx-auto mb-4" />
                <h3 className="font-semibold text-navy text-lg mb-2">Login Required</h3>
                <p className="text-gray-500 text-sm mb-6">
                  Please login or register to list your property on Laxmi Estate.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link to="/login" className="btn-navy !py-2.5">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary !py-2.5">
                    Register
                  </Link>
                </div>
              </div>
            ) : published ? (
              <div className="bg-white rounded-sm p-8 shadow-xl text-center">
                <CheckCircle className="w-14 h-14 text-green-500 mx-auto mb-4" />
                <h3 className="font-semibold text-navy text-xl mb-2">Property Listed!</h3>
                <p className="text-gray-500 text-sm mb-6">
                  <strong>{published.title}</strong> is now live on Laxmi Estate.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link
                    to={`/property/${published.id}`}
                    className="btn-primary !py-2.5 flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" />
                    View Listing
                  </Link>
                  <Link to="/properties" className="btn-navy !py-2.5">
                    All Properties
                  </Link>
                </div>
                <button
                  onClick={() => setPublished(null)}
                  className="text-sm text-gray-400 hover:text-gold mt-6"
                >
                  List another property
                </button>
              </div>
            ) : (
              <form onSubmit={handlePayAndList} className="bg-white rounded-sm p-8 shadow-xl space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gold rounded-sm flex items-center justify-center">
                    <Home className="w-5 h-5 text-navy" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-navy">List Your Property</h3>
                    <p className="text-gray-400 text-xs">
                      Logged in as {user?.name} · ₹{LISTING_FEE} listing fee
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Property Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={set("title")}
                    className={inputClass}
                    placeholder="e.g. 3BHK Apartment in Garkheda"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                      Price
                    </label>
                    <input
                      type="text"
                      required
                      value={form.price}
                      onChange={set("price")}
                      className={inputClass}
                      placeholder="e.g. ₹85 Lakh"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                      Area
                    </label>
                    <input
                      type="text"
                      required
                      value={form.area}
                      onChange={set("area")}
                      className={inputClass}
                      placeholder="e.g. 1,200 sq.ft"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={set("location")}
                    className={inputClass}
                    placeholder="Area, Sambhaji Nagar"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                      Type
                    </label>
                    <select value={form.type} onChange={set("type")} className={inputClass}>
                      {PROPERTY_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                      Category
                    </label>
                    <select value={form.category} onChange={set("category")} className={inputClass}>
                      {PROPERTY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                      Beds
                    </label>
                    <input type="number" min="0" value={form.bedrooms} onChange={set("bedrooms")} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                      Baths
                    </label>
                    <input type="number" min="0" value={form.bathrooms} onChange={set("bathrooms")} className={inputClass} />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Builder Name <span className="text-gray-400 normal-case">(optional)</span>
                  </label>
                  <input type="text" value={form.builderName} onChange={set("builderName")} className={inputClass} />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={set("description")}
                    className={`${inputClass} resize-none`}
                    placeholder="Describe your property..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Amenities <span className="text-gray-400 normal-case">(one per line)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={form.amenities}
                    onChange={set("amenities")}
                    className={`${inputClass} resize-none`}
                    placeholder={"Parking\nLift\nSecurity"}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
                    Property Photos{" "}
                    <span className="text-gray-400 normal-case">
                      (JPG/PNG, max 5MB each — up to {MAX_GALLERY_IMAGES} images)
                    </span>
                  </label>

                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/jpeg,image/png,.jpg,.jpeg,.png"
                    multiple
                    className="hidden"
                    onChange={(e) => handleGalleryAdd(e.target.files)}
                  />

                  {galleryItems.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                      {galleryItems.map((item, i) => (
                        <div
                          key={item.id}
                          className="relative group rounded-sm overflow-hidden border border-gray-200 aspect-[4/3]"
                        >
                          <img src={item.preview} alt="" className="w-full h-full object-cover" />
                          {i === 0 && (
                            <span className="absolute top-2 left-2 bg-gold text-navy text-[10px] font-semibold px-2 py-0.5 rounded-sm uppercase">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(item.id)}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
                            aria-label="Remove image"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={galleryItems.length >= MAX_GALLERY_IMAGES}
                    className="w-full border-2 border-dashed border-gray-200 rounded-sm p-5 flex items-center justify-center gap-2 hover:border-gold hover:bg-gold/5 transition-colors disabled:opacity-50"
                  >
                    {galleryItems.length > 0 ? (
                      <>
                        <Plus className="w-4 h-4 text-gold" />
                        <span className="text-sm font-medium text-navy">
                          Add More Photos ({galleryItems.length}/{MAX_GALLERY_IMAGES})
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-5 h-5 text-gold" />
                        <span className="text-sm text-navy/70">Upload property photos (optional)</span>
                      </>
                    )}
                  </button>
                  <p className="text-xs text-gray-400 mt-2">
                    First photo is used as the cover image on property cards.
                  </p>
                </div>

                <div className="p-4 bg-gold/10 border border-gold/30 rounded-sm text-sm text-navy">
                  <p className="font-semibold flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-gold" />
                    Listing Fee: ₹{LISTING_FEE}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Pay once to publish your property. It will appear in All Properties immediately.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 !py-3 disabled:opacity-50"
                >
                  <CreditCard className="w-4 h-4" />
                  {loading ? "Processing..." : `Pay ₹${LISTING_FEE} & List Property`}
                </button>

                {error && <p className="text-red-600 text-sm text-center">{error}</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
