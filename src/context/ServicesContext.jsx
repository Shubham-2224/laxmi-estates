import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as api from "../api/client";

const defaultSection = {
  subtitle: "What We Offer",
  title: "Our Services",
  description: "Comprehensive real estate solutions tailored to your unique needs and aspirations.",
};

const ServicesContext = createContext(null);

export function ServicesProvider({ children }) {
  const [section, setSection] = useState(defaultSection);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getServices();
      setSection(data.section || defaultSection);
      setServices(data.items || []);
    } catch {
      /* keep empty if server offline */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateSection = useCallback(async (data) => {
    const updated = await api.updateServicesSection(data);
    setSection(updated);
  }, []);

  const addService = useCallback(async (service) => {
    const created = await api.createService(service);
    setServices((prev) => [...prev, created]);
    return created;
  }, []);

  const updateServiceById = useCallback(async (id, data) => {
    const updated = await api.updateService(id, data);
    setServices((prev) => prev.map((s) => (s.id === Number(id) ? updated : s)));
    return updated;
  }, []);

  const deleteServiceById = useCallback(async (id) => {
    await api.deleteService(id);
    setServices((prev) => prev.filter((s) => s.id !== Number(id)));
  }, []);

  return (
    <ServicesContext.Provider
      value={{
        section,
        services,
        loading,
        updateSection,
        addService,
        updateService: updateServiceById,
        deleteService: deleteServiceById,
        refresh,
      }}
    >
      {children}
    </ServicesContext.Provider>
  );
}

export function useServices() {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error("useServices must be used within ServicesProvider");
  return ctx;
}
