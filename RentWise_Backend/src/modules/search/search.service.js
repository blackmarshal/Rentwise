import propertyService, { normalizeProperty, propertyRepo } from "../properties/property.service.js";
import { userRepo } from "../auth/auth.service.js";

const searchListings = async (filters = {}, userId = null) => {
  const result = await propertyService.listProperties(filters);

  const term = String(filters.q || filters.keyword || "").trim();
  if (userId && term) {
    const user = await userRepo.findById(userId);
    if (user) {
      const next = [term, ...(user.recentSearches || []).filter((t) => t !== term)].slice(0, 6);
      await userRepo.updateById(user.id, { recentSearches: next });
    }
  }

  return result;
};

const getPopularAreas = async () => {
  const all = (await propertyRepo.find({ isDeleted: false })).map(normalizeProperty);
  const map = new Map();

  for (const p of all) {
    const area = p.locality || p.city || "Pune";
    if (!map.has(area)) {
      map.set(area, {
        name: area,
        subtitle: p.nearestLandmark || `Verified homes in ${area}`,
        listingsCount: 0,
        avgRent: 0,
        totalRent: 0,
      });
    }
    const entry = map.get(area);
    entry.listingsCount += 1;
    entry.totalRent += Number(p.cost?.baseRent ?? 0);
    entry.avgRent = Math.round(entry.totalRent / entry.listingsCount);
  }

  return {
    areas: Array.from(map.values()).map(({ totalRent, ...rest }) => rest),
  };
};

const getSuggestions = async (q = "") => {
  const query = String(q).trim().toLowerCase();
  const all = (await propertyRepo.find({ isDeleted: false })).map(normalizeProperty);
  const areaData = await getPopularAreas();

  const matchingAreas = areaData.areas.filter(
    (a) =>
      !query ||
      a.name.toLowerCase().includes(query) ||
      a.subtitle.toLowerCase().includes(query)
  );

  const matchingProperties = all
    .filter(
      (p) =>
        !query ||
        (p.title || "").toLowerCase().includes(query) ||
        (p.locality || "").toLowerCase().includes(query) ||
        (p.nearestLandmark || "").toLowerCase().includes(query)
    )
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      title: p.title,
      locality: p.locality,
      rentScore: p.rentScore,
      baseRent: p.cost?.baseRent,
    }));

  return { areas: matchingAreas, properties: matchingProperties };
};

const getRecentSearches = async (userId) => {
  const user = await userRepo.findById(userId);
  return { recentSearches: user?.recentSearches || [] };
};

const clearRecentSearches = async (userId) => {
  await userRepo.updateById(userId, { recentSearches: [] });
  return { recentSearches: [] };
};

export default {
  searchListings,
  getPopularAreas,
  getSuggestions,
  getRecentSearches,
  clearRecentSearches,
};
