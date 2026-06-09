import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Home, PlusCircle } from "lucide-react";
import { getMyListings } from "../api/client";
import { useProperties } from "../context/PropertyContext";
import PropertyCard from "../components/PropertyCard";

export default function MyListings() {
  const { refresh: refreshProperties } = useProperties();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyListings();
      setListings(data);
      await refreshProperties();
    } catch (err) {
      setError(err.message || "Could not load your listings.");
    } finally {
      setLoading(false);
    }
  }, [refreshProperties]);

  useEffect(() => {
    load();
  }, [load]);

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

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="section-subtitle">Seller Dashboard</p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-navy">
              Your Selling
            </h1>
            <p className="text-gray-500 mt-3 max-w-2xl">
              Properties you have listed for sale. View details on any listing without a
              subscription.
            </p>
          </div>
          <Link
            to="/#sell-property"
            className="btn-primary inline-flex items-center gap-2 !py-2.5 !px-5 !text-xs shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            List New Property
          </Link>
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-100 rounded-sm p-8 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button onClick={load} className="btn-primary !py-2.5 !px-6 !text-xs">
              Try Again
            </button>
          </div>
        ) : loading ? (
          <p className="text-gray-400 text-center py-16">Loading your listings...</p>
        ) : listings.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-sm p-12 text-center">
            <Home className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h2 className="font-display text-xl font-semibold text-navy mb-2">
              No listings yet
            </h2>
            <p className="text-gray-500 mb-6 max-w-md mx-auto">
              You haven&apos;t listed any properties for sale. Pay ₹199 to publish your
              property on Laxmi Estate.
            </p>
            <Link to="/#sell-property" className="btn-primary inline-flex items-center gap-2">
              <PlusCircle className="w-4 h-4" />
              Sell Your Property
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-6">
              {listings.length} {listings.length === 1 ? "property" : "properties"} listed
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {listings.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
