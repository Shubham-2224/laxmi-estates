import { Link } from "react-router-dom";
import { MapPin, Maximize, BedDouble, ArrowRight } from "lucide-react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80&auto=format&fit=crop";

export default function PropertyCard({ property }) {
  const imageSrc = property.image || FALLBACK_IMAGE;

  return (
    <div className="group bg-white rounded-sm overflow-hidden border border-gray-100 card-hover">
      <div className="relative overflow-hidden aspect-[4/3] bg-gray-100">
        <img
          src={imageSrc}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.src !== FALLBACK_IMAGE) {
              e.currentTarget.src = FALLBACK_IMAGE;
            }
          }}
        />
        <div className="absolute top-4 left-4">
          <span className="bg-gold text-navy text-xs font-semibold px-3 py-1 rounded-sm uppercase tracking-wider">
            {property.type}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-navy/80 to-transparent p-4 pt-12">
          <p className="text-gold font-display text-xl font-semibold">{property.price}</p>
        </div>
      </div>

      <div className="p-5 md:p-6">
        <h3 className="font-display text-lg font-semibold text-navy mb-2 group-hover:text-gold transition-colors">
          {property.title}
        </h3>
        <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-4">
          <MapPin className="w-3.5 h-3.5 text-gold shrink-0" />
          {property.location}
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-5 pb-5 border-b border-gray-100">
          <span className="flex items-center gap-1.5">
            <Maximize className="w-3.5 h-3.5 text-gold" />
            {property.area}
          </span>
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-gold" />
              {property.bedrooms} Beds
            </span>
          )}
        </div>

        <Link
          to={`/property/${property.id}`}
          className="inline-flex items-center gap-2 text-navy font-semibold text-sm uppercase tracking-wider hover:text-gold transition-colors group/btn"
        >
          View Details
          <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
