import { Link } from "react-router-dom";
import {
  Building2,
  Star,
  Plus,
  RotateCcw,
  Settings,
  Pencil,
  Trash2,
  Globe,
  Inbox,
} from "lucide-react";
import { useProperties } from "../../context/PropertyContext";

export default function AdminDashboard() {
  const { properties, deleteProperty, resetToDefaults } = useProperties();
  const featured = properties.filter((p) => p.featured);

  const handleReset = async () => {
    if (!window.confirm("Reset all properties to default sample data?")) return;
    try {
      await resetToDefaults();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await deleteProperty(id);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-2xl font-semibold text-navy">
          Laxmi Estate Admin Panel
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Manage properties and customize your website from here
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Link
          to="/admin/properties"
          className="bg-white border-2 border-gold/30 rounded-sm p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gold/10 rounded-sm flex items-center justify-center group-hover:bg-gold transition-colors">
              <Building2 className="w-6 h-6 text-gold group-hover:text-navy transition-colors" />
            </div>
            <div>
              <h2 className="font-semibold text-navy text-lg">Manage Properties</h2>
              <p className="text-gray-500 text-sm mt-1">
                Add, edit, remove, and feature property listings
              </p>
              <p className="text-gold text-sm font-medium mt-3">
                {properties.length} properties · {featured.length} featured →
              </p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/messages"
          className="bg-white border-2 border-red-200/50 rounded-sm p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-red-50 rounded-sm flex items-center justify-center group-hover:bg-red-100 transition-colors">
              <Inbox className="w-6 h-6 text-red-500" />
            </div>
            <div>
              <h2 className="font-semibold text-navy text-lg">Messages & Inquiries</h2>
              <p className="text-gray-500 text-sm mt-1">
                View contact form messages and property inquiries
              </p>
              <p className="text-red-500 text-sm font-medium mt-3">Open inbox →</p>
            </div>
          </div>
        </Link>

        <Link
          to="/admin/website"
          className="bg-white border-2 border-navy/10 rounded-sm p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-navy/10 rounded-sm flex items-center justify-center group-hover:bg-navy transition-colors">
              <Globe className="w-6 h-6 text-navy group-hover:text-gold transition-colors" />
            </div>
            <div>
              <h2 className="font-semibold text-navy text-lg">Customize Website</h2>
              <p className="text-gray-500 text-sm mt-1">
                Edit hero, contact info, about section, and statistics
              </p>
              <p className="text-navy text-sm font-medium mt-3">Open settings →</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          { label: "Total Properties", value: properties.length, icon: Building2 },
          { label: "Featured", value: featured.length, icon: Star },
          { label: "Residential", value: properties.filter((p) => p.type === "Residential").length, icon: Building2 },
          { label: "Commercial", value: properties.filter((p) => p.type === "Commercial").length, icon: Building2 },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white border border-gray-100 rounded-sm p-5">
            <Icon className="w-5 h-5 text-gold mb-2" />
            <p className="text-2xl font-bold text-navy">{value}</p>
            <p className="text-gray-500 text-xs">{label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white border border-gray-100 rounded-sm p-6 mb-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold text-navy">Recent Properties</h2>
          <div className="flex gap-2">
            <Link to="/admin/properties/new" className="btn-primary flex items-center gap-2 !py-2 !px-4 !text-xs">
              <Plus className="w-3.5 h-3.5" />
              Add Property
            </Link>
            <Link to="/admin/website" className="btn-navy flex items-center gap-2 !py-2 !px-4 !text-xs">
              <Settings className="w-3.5 h-3.5" />
              Website
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.slice(0, 6).map((property) => (
            <div
              key={property.id}
              className="border border-gray-100 rounded-sm overflow-hidden hover:border-gold/30 transition-colors"
            >
              <img
                src={property.image}
                alt=""
                className="w-full h-32 object-cover bg-gray-100"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-navy text-sm line-clamp-1">{property.title}</p>
                    <p className="text-gold text-sm font-semibold">{property.price}</p>
                  </div>
                  {property.featured && <Star className="w-4 h-4 text-gold fill-gold shrink-0" />}
                </div>
                <div className="flex gap-2 mt-3">
                  <Link
                    to={`/admin/properties/${property.id}/edit`}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-medium text-navy border border-gray-200 rounded-sm hover:border-gold transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(property.id, property.title)}
                    className="p-1.5 text-gray-400 hover:text-red-500 border border-gray-200 rounded-sm transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {properties.length > 6 && (
          <Link
            to="/admin/properties"
            className="block text-center text-sm text-gold hover:underline mt-4"
          >
            View all {properties.length} properties
          </Link>
        )}
      </div>

      <button
        onClick={handleReset}
        className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-500 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Reset properties to defaults
      </button>
    </div>
  );
}
