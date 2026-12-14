import { getOpenSlotCount, getOfferSlots } from "./bookingService";

export function searchOffers(state, query = "") {
  const normalized = String(query).trim().toLowerCase();
  if (!normalized) return [...state.offers];

  return state.offers.filter((offer) => {
    const mentor = state.members.find((member) => member.id === offer.mentorId);
    return offer.title.toLowerCase().includes(normalized) ||
      (mentor?.name || "").toLowerCase().includes(normalized);
  });
}

export function filterOffers(state, {
  query = "",
  category = "All categories",
  level = "All levels",
  sortBy = "featured"
} = {}) {
  let result = searchOffers(state, query).filter((offer) =>
    (category === "All categories" || offer.category === category) &&
    (level === "All levels" || offer.level === level)
  );

  if (sortBy === "cost-asc") {
    result = [...result].sort((a, b) => a.creditCost - b.creditCost);
  } else if (sortBy === "cost-desc") {
    result = [...result].sort((a, b) => b.creditCost - a.creditCost);
  } else if (sortBy === "rating-desc") {
    result = [...result].sort((a, b) => b.rating - a.rating);
  } else if (sortBy === "rating-asc") {
    result = [...result].sort((a, b) => a.rating - b.rating);
  }

  return result.map((offer) => {
    const openSlots = getOpenSlotCount(state, offer.id);
    return {
      ...offer,
      openSlots,
      availability: openSlots > 0 ? "Available" : "Fully Booked",
      slots: getOfferSlots(state, offer.id)
    };
  });
}

export function getOfferAvailability(state, offerId) {
  const openSlots = getOpenSlotCount(state, offerId);
  return {
    openSlots,
    isFullyBooked: openSlots === 0,
    label: openSlots === 0 ? "Fully Booked" : `${openSlots} open slots`
  };
}
