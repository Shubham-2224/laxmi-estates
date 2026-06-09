import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { defaultSiteSettings, formatPhone } from "../data/defaultSiteSettings";
import * as api from "../api/client";

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(defaultSiteSettings);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.getSettings();
      setSettings({ ...defaultSiteSettings, ...data });
    } catch {
      /* keep defaults if server offline */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateSettings = useCallback(async (section, data) => {
    const updated = await api.updateSettingsSection(section, data);
    setSettings((prev) => ({ ...prev, [section]: updated }));
  }, []);

  const updateStats = useCallback(async (stats) => {
    await api.updateSettingsSection("stats", stats);
    setSettings((prev) => ({ ...prev, stats }));
  }, []);

  const resetSiteSettings = useCallback(async () => {
    await api.resetDatabase();
    await refresh();
  }, [refresh]);

  const contact = useMemo(() => {
    const c = settings.contact || defaultSiteSettings.contact;
    return {
      ...c,
      phonePrimaryDisplay: formatPhone(c.phonePrimary),
      phoneSecondaryDisplay: formatPhone(c.phoneSecondary),
      whatsappNumber: `91${String(c.phonePrimary).replace(/\D/g, "")}`,
      mapEmbedUrl: c.mapEmbedUrl,
      address: {
        line1: c.addressLine1,
        line2: c.addressLine2,
        city: c.city,
        country: c.country,
        full: `${c.addressLine1}, ${c.addressLine2}, ${c.city}, ${c.country}`,
      },
    };
  }, [settings.contact]);

  return (
    <SiteContext.Provider
      value={{
        settings,
        contact,
        loading,
        updateSettings,
        updateStats,
        resetSiteSettings,
        refresh,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used within SiteProvider");
  return ctx;
}
