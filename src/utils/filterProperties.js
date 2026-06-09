export function filterProperties(properties, filters) {
  if (!filters) return properties;
  return properties.filter((p) => {
    if (filters.location && !p.location.toLowerCase().includes(filters.location)) return false;
    if (filters.type && filters.type !== "All Types") {
      const matchType = p.type === filters.type || p.category === filters.type;
      if (!matchType) return false;
    }
    if (filters.minPrice !== undefined && p.priceValue < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && p.priceValue > filters.maxPrice) return false;
    return true;
  });
}
