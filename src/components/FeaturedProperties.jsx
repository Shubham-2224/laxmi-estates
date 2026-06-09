import PropertyCard from "./PropertyCard";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useInView } from "../hooks/useInView";
import { filterProperties } from "../utils/filterProperties";

export default function FeaturedProperties({ properties, filters, limit, totalCount, showViewAll }) {
  const [ref, isInView] = useInView();

  const filtered = filterProperties(properties, filters);
  const displayed = limit ? filtered.slice(0, limit) : filtered;

  return (
    <section id="properties" className="section-padding bg-gray-50/50" ref={ref}>
      <div className="container-custom">
        <div className={`text-center mb-14 transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="section-subtitle">Our Portfolio</p>
          <h2 className="section-title">Featured Properties</h2>
          <p className="text-gray-500 mt-4 max-w-xl mx-auto">
            Explore our handpicked selection of premium properties in Sambhaji Nagar and nearby areas.
          </p>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No properties match your search criteria.</p>
            <p className="text-gray-400 text-sm mt-2">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {displayed.map((property, i) => (
              <div
                key={property.id}
                className={`transition-all duration-700 ${isInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <PropertyCard property={property} />
              </div>
            ))}
          </div>
        )}

        {showViewAll && (
          <div className="text-center mt-12">
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 btn-navy !py-3.5 !px-10 group"
            >
              View All {totalCount} Properties
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
