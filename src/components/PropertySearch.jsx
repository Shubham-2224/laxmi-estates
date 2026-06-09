import { useState } from "react";
import { Search, MapPin } from "lucide-react";
import { propertyTypes, priceRanges } from "../data/properties";

export default function PropertySearch({ onSearch }) {
  const [location, setLocation] = useState("");
  const [type, setType] = useState("All Types");
  const [priceRange, setPriceRange] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const range = priceRanges[priceRange];
    onSearch?.({
      location: location.toLowerCase(),
      type,
      minPrice: range.min,
      maxPrice: range.max,
    });
    document.getElementById("properties")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="search" className="relative -mt-20 z-20 px-4 sm:px-6 lg:px-8">
      <div className="container-custom">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-sm shadow-2xl shadow-navy/10 p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 items-end border border-gray-100"
        >
          <div className="lg:col-span-1">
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
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors"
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
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors bg-white"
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
              className="w-full px-4 py-3 border border-gray-200 rounded-sm text-sm focus:border-gold transition-colors bg-white"
            >
              {priceRanges.map((range, i) => (
                <option key={range.label} value={i}>
                  {range.label}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn-navy w-full flex items-center gap-2 !py-3">
            <Search className="w-4 h-4" />
            Search
          </button>
        </form>
      </div>
    </section>
  );
}
