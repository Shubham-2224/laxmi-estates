import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as api from "../api/client";

const PropertyContext = createContext(null);

export function PropertyProvider({ children }) {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getProperties();
      setProperties(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const getPropertyById = useCallback(
    (id) => properties.find((p) => p.id === Number(id)),
    [properties]
  );

  const addProperty = useCallback(async (property) => {
    const created = await api.createProperty(property);
    setProperties((prev) => [...prev, created]);
    return created;
  }, []);

  const updatePropertyById = useCallback(async (id, updates) => {
    const updated = await api.updateProperty(id, updates);
    setProperties((prev) => prev.map((p) => (p.id === Number(id) ? updated : p)));
    return updated;
  }, []);

  const deletePropertyById = useCallback(async (id) => {
    await api.deleteProperty(id);
    setProperties((prev) => prev.filter((p) => p.id !== Number(id)));
  }, []);

  const toggleFeatured = useCallback(
    async (id) => {
      const property = properties.find((p) => p.id === Number(id));
      if (!property) return;
      await updatePropertyById(id, { featured: !property.featured });
    },
    [properties, updatePropertyById]
  );

  const resetToDefaults = useCallback(async () => {
    await api.resetDatabase();
    await refresh();
  }, [refresh]);

  return (
    <PropertyContext.Provider
      value={{
        properties,
        loading,
        error,
        getPropertyById,
        addProperty,
        updateProperty: updatePropertyById,
        deleteProperty: deletePropertyById,
        toggleFeatured,
        resetToDefaults,
        refresh,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperties() {
  const ctx = useContext(PropertyContext);
  if (!ctx) throw new Error("useProperties must be used within PropertyProvider");
  return ctx;
}
