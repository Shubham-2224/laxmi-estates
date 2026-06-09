import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, ArrowLeft, SlidersHorizontal } from "lucide-react";
import { useProperties } from "../context/PropertyContext";
import PropertyCard from "../components/PropertyCard";
import { propertyTypes, priceRanges } from "../data/properties";
import { filterProperties } from "../utils/filterProperties";

export default function AllProperties() {
  const { properties } = useProperties();
  const [location, setLocation] = useState("");
  const [type, setType] = useState("All Types");
  const [priceRange, setPriceRange] = useState(0);
  const [filters, setFilters] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    const range = priceRanges[priceRange];
    setFilters({
      location: location.toLowerCase(),
      type,
      minPrice: range.min,
      maxPrice: range.max,
    });
  };

  const clearFilters = () => {
    setLocation("");
    setType("All Types");
    setPriceRange(0);
    setFilters(null);
  };

  const filtered = filterProperties(properties, filters);

  return (
    <div className="pt-28 pb-16 min-h-screen bg-gray-50/50">
      <div className="container-custom px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-navy/60 hover:text-gold transition-colors text-sm mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <div className="mb-10">
          <p className="section-subtitle">Browse Listings</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold text-navy">
            All Properties
          </h1>
          <p className="text-gray-500 mt-3 max-w-2xl">
            Explore our complete collection of {properties.length} premium properties across
            Sambhaji Nagar — residential, commercial, and plots.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="bg-white rounded-sm shadow-sm border border-gray-100 p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end mb-10"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gold" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter city or area"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-sm text-sm text-navy focus:border-gold"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Property Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm text-navy bg-white focus:border-gold"
            >
              {propertyTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy/60 uppercase tracking-wider mb-2">
              Price Range
            </label>
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm text-navy bg-white focus:border-gold"
            >
              {priceRanges.map((range, i) => (
                <option key={range.label} value={i}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-navy flex-1 flex items-center justify-center gap-2 !py-3">
              <Search className="w-4 h-4" />
              Search
            </button>
            {filters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-3 border border-gray-200 rounded-sm text-sm text-navy/70 hover:border-gold transition-colors"
                title="Clear filters"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        <p className="text-sm text-gray-500 mb-6">
          Showing <strong className="text-navy">{filtered.length}</strong> of{" "}
          <strong className="text-navy">{properties.length}</strong> properties
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-sm border border-gray-100">
            <p className="text-gray-500 text-lg">No properties match your search.</p>
            <button onClick={clearFilters} className="btn-primary mt-6 !py-2.5 !px-6 !text-xs">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filtered.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
