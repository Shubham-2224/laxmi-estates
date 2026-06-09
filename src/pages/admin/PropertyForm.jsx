import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Save, Eye } from "lucide-react";
import { useProperties } from "../../context/PropertyContext";
import { PROPERTY_TYPES, PROPERTY_CATEGORIES } from "../../data/admin";
import ImageUpload from "../../components/admin/ImageUpload";
import GalleryUpload from "../../components/admin/GalleryUpload";

const emptyForm = {
  title: "",
  price: "",
  priceValue: "",
  location: "",
  area: "",
  bedrooms: 0,
  bathrooms: 0,
  type: "Residential",
  category: "Apartments",
  image: "",
  gallery: [],
  featured: true,
  description: "",
  amenities: "",
  sellerName: "",
  sellerPhone: "",
  sellerEmail: "",
  builderName: "",
};

function toFormData(property) {
  if (!property) return emptyForm;
  return {
    title: property.title,
    price: property.price,
    priceValue: property.priceValue,
    location: property.location,
    area: property.area,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    type: property.type,
    category: property.category,
    image: property.image,
    gallery: property.gallery || [],
    featured: property.featured,
    description: property.description,
    amenities: property.amenities.join("\n"),
    sellerName: property.sellerName || "",
    sellerPhone: property.sellerPhone || "",
    sellerEmail: property.sellerEmail || "",
    builderName: property.builderName || "",
  };
}

function toPropertyData(form) {
  return {
    title: form.title.trim(),
    price: form.price.trim(),
    priceValue: Number(form.priceValue) || 0,
    location: form.location.trim(),
    area: form.area.trim(),
    bedrooms: Number(form.bedrooms) || 0,
    bathrooms: Number(form.bathrooms) || 0,
    type: form.type,
    category: form.category,
    image: form.image,
    gallery: form.gallery.length > 0 ? form.gallery : form.image ? [form.image] : [],
    featured: form.featured,
    description: form.description.trim(),
    amenities: form.amenities
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    sellerName: form.sellerName.trim(),
    sellerPhone: form.sellerPhone.trim(),
    sellerEmail: form.sellerEmail.trim(),
    builderName: form.builderName.trim(),
  };
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
        {label}
      </label>
      {children}
      {hint && <p className="text-gray-400 text-xs mt-1">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full px-4 py-2.5 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors";

export default function PropertyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { getPropertyById, addProperty, updateProperty } = useProperties();
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isEdit) {
      const property = getPropertyById(id);
      if (property) setForm(toFormData(property));
    }
  }, [id, isEdit, getPropertyById]);

  const set = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = toPropertyData(form);

    if (!data.image) {
      alert("Please upload a main property image (JPG or PNG).");
      return;
    }

    try {
      if (isEdit) {
        await updateProperty(id, data);
      } else {
        await addProperty(data);
      }
      setSaved(true);
      setTimeout(() => navigate("/admin/properties"), 800);
    } catch (err) {
      alert(err.message || "Failed to save. Make sure the server is running.");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            to="/admin/properties"
            className="p-2 text-gray-400 hover:text-navy transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-semibold text-navy">
              {isEdit ? "Edit Property" : "Add New Property"}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {isEdit ? `Editing property #${id}` : "Fill in the details below"}
            </p>
          </div>
        </div>
        {isEdit && (
          <a
            href={`/property/${id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gold transition-colors"
          >
            <Eye className="w-4 h-4" />
            Preview
          </a>
        )}
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white border border-gray-100 rounded-sm p-6 space-y-5">
            <h2 className="font-semibold text-navy border-b border-gray-100 pb-3">
              Basic Information
            </h2>

            <Field label="Property Title">
              <input
                type="text"
                value={form.title}
                onChange={set("title")}
                className={inputClass}
                placeholder="e.g. Laxmi Heights Premium 3BHK"
                required
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Display Price" hint='Shown on cards, e.g. "₹85 Lakh"'>
                <input
                  type="text"
                  value={form.price}
                  onChange={set("price")}
                  className={inputClass}
                  placeholder="₹85 Lakh"
                  required
                />
              </Field>
              <Field label="Price Value (₹)" hint="Number for search filter, e.g. 8500000">
                <input
                  type="number"
                  value={form.priceValue}
                  onChange={set("priceValue")}
                  className={inputClass}
                  placeholder="8500000"
                  required
                  min="0"
                />
              </Field>
            </div>

            <Field label="Location">
              <input
                type="text"
                value={form.location}
                onChange={set("location")}
                className={inputClass}
                placeholder="Garkheda Parisar, Sambhaji Nagar"
                required
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <Field label="Area">
                <input
                  type="text"
                  value={form.area}
                  onChange={set("area")}
                  className={inputClass}
                  placeholder="1,450 sq.ft"
                  required
                />
              </Field>
              <Field label="Bedrooms">
                <input
                  type="number"
                  value={form.bedrooms}
                  onChange={set("bedrooms")}
                  className={inputClass}
                  min="0"
                />
              </Field>
              <Field label="Bathrooms">
                <input
                  type="number"
                  value={form.bathrooms}
                  onChange={set("bathrooms")}
                  className={inputClass}
                  min="0"
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Property Type">
                <select value={form.type} onChange={set("type")} className={inputClass}>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Category">
                <select value={form.category} onChange={set("category")} className={inputClass}>
                  {PROPERTY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Description">
              <textarea
                value={form.description}
                onChange={set("description")}
                rows={5}
                className={`${inputClass} resize-none`}
                placeholder="Describe the property in detail..."
                required
              />
            </Field>
          </section>

          <section className="bg-white border border-gray-100 rounded-sm p-6 space-y-5">
            <h2 className="font-semibold text-navy border-b border-gray-100 pb-3">Images</h2>

            <ImageUpload
              label="Main Property Image"
              hint="Upload a JPG or PNG photo. This appears on property cards."
              value={form.image}
              onChange={(url) => {
                setForm((prev) => ({ ...prev, image: url }));
                setSaved(false);
              }}
              required
            />

            <GalleryUpload
              label="Gallery Images"
              hint="Upload additional JPG or PNG photos for the property detail page."
              value={form.gallery}
              onChange={(gallery) => {
                setForm((prev) => ({ ...prev, gallery }));
                setSaved(false);
              }}
            />
          </section>

          <section className="bg-white border border-gray-100 rounded-sm p-6 space-y-5">
            <h2 className="font-semibold text-navy border-b border-gray-100 pb-3">Amenities</h2>
            <Field label="Amenities List" hint="One amenity per line">
              <textarea
                value={form.amenities}
                onChange={set("amenities")}
                rows={5}
                className={`${inputClass} resize-none`}
                placeholder={"Modular Kitchen\nCovered Parking\n24/7 Security"}
              />
            </Field>
          </section>

          <section className="bg-white border border-gray-100 rounded-sm p-6 space-y-5">
            <h2 className="font-semibold text-navy border-b border-gray-100 pb-3">
              Seller Details
            </h2>
            <p className="text-xs text-gray-400 -mt-2">
              Seller contact is shown to subscribed users. Builder name only (no builder contact).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Seller Name">
                <input type="text" value={form.sellerName} onChange={set("sellerName")} className={inputClass} />
              </Field>
              <Field label="Seller Phone">
                <input type="tel" value={form.sellerPhone} onChange={set("sellerPhone")} className={inputClass} />
              </Field>
              <Field label="Seller Email">
                <input type="email" value={form.sellerEmail} onChange={set("sellerEmail")} className={inputClass} />
              </Field>
              <Field label="Builder Name" hint="Name only — no phone or email">
                <input type="text" value={form.builderName} onChange={set("builderName")} className={inputClass} />
              </Field>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white border border-gray-100 rounded-sm p-6 space-y-5 sticky top-8">
            <h2 className="font-semibold text-navy border-b border-gray-100 pb-3">Publish</h2>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={set("featured")}
                className="w-4 h-4 accent-gold"
              />
              <div>
                <p className="text-sm font-medium text-navy">Featured on Homepage</p>
                <p className="text-xs text-gray-400">Show this property in the featured section</p>
              </div>
            </label>

            <button
              type="submit"
              className="btn-primary w-full flex items-center justify-center gap-2 !py-3"
            >
              <Save className="w-4 h-4" />
              {isEdit ? "Save Changes" : "Add Property"}
            </button>

            {saved && (
              <p className="text-green-600 text-sm text-center">Saved successfully!</p>
            )}

            <Link
              to="/admin/properties"
              className="block text-center text-sm text-gray-400 hover:text-navy transition-colors"
            >
              Cancel
            </Link>
          </section>

          <section className="bg-amber-50 border border-amber-200 rounded-sm p-5">
            <p className="text-amber-800 text-xs leading-relaxed">
              <strong>Image upload:</strong> Only <strong>JPG</strong> and <strong>PNG</strong> files
              are accepted (max 5MB each). Images are saved automatically when you save the property.
            </p>
          </section>
        </div>
      </form>
    </div>
  );
}
