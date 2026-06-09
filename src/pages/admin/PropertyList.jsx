import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Star, ExternalLink } from "lucide-react";
import { useProperties } from "../../context/PropertyContext";

export default function PropertyList() {
  const { properties, deleteProperty, toggleFeatured } = useProperties();

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteProperty(id);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-semibold text-navy">Manage Properties</h1>
          <p className="text-gray-500 text-sm mt-1">
            Add, edit, remove, and customize all property listings
          </p>
        </div>
        <Link to="/admin/properties/new" className="btn-primary flex items-center justify-center gap-2 !py-2.5">
          <Plus className="w-4 h-4" />
          Add New Property
        </Link>
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-10">
        {properties.map((property) => (
          <div
            key={property.id}
            className="bg-white border border-gray-100 rounded-sm overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="relative">
              <img
                src={property.image}
                alt={property.title}
                className="w-full h-44 object-cover bg-gray-100"
              />
              <button
                onClick={() => toggleFeatured(property.id)}
                className={`absolute top-3 right-3 p-1.5 rounded-sm transition-colors ${
                  property.featured
                    ? "bg-gold text-navy"
                    : "bg-white/90 text-gray-400 hover:text-gold"
                }`}
                title={property.featured ? "Remove from homepage" : "Show on homepage"}
              >
                <Star className={`w-4 h-4 ${property.featured ? "fill-current" : ""}`} />
              </button>
              <span className="absolute top-3 left-3 bg-navy text-white text-xs px-2 py-0.5 rounded-sm">
                {property.type}
              </span>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-medium text-navy line-clamp-1">{property.title}</h3>
                {property.userListed && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-sm shrink-0">
                    User Listed
                  </span>
                )}
              </div>
              <p className="text-gray-500 text-xs mt-0.5">{property.location}</p>
              <p className="text-gold font-semibold mt-2">{property.price}</p>
              <p className="text-gray-400 text-xs mt-1">
                {property.area}
                {property.bedrooms > 0 && ` · ${property.bedrooms} Beds`}
              </p>

              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                <Link
                  to={`/admin/properties/${property.id}/edit`}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold uppercase tracking-wide bg-navy text-white rounded-sm hover:bg-navy-light transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Customize
                </Link>
                <a
                  href={`/property/${property.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 border border-gray-200 rounded-sm text-gray-400 hover:text-navy transition-colors"
                  title="Preview"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleDelete(property.id, property.title)}
                  className="p-2 border border-gray-200 rounded-sm text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {properties.length === 0 && (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-sm">
          <p className="text-gray-400 mb-4">No properties yet</p>
          <Link to="/admin/properties/new" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Your First Property
          </Link>
        </div>
      )}
    </div>
  );
}
