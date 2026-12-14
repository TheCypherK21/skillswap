import { createInitialState, createDemoSlots } from "../data/createDemoData.js";
import { createId } from "./idGenerator.js";

export const STORAGE_KEY = "skillswap_data_v2";
const LEGACY_STORAGE_KEY = "skillswap_foundation_v1";

function isValidState(value) {
  return value &&
    value.schemaVersion === 2 &&
    Array.isArray(value.members) &&
    Array.isArray(value.offers) &&
    Array.isArray(value.slots) &&
    Array.isArray(value.bookings) &&
    Array.isArray(value.transactions) &&
    Array.isArray(value.systemLedger) &&
    value.systemAccounts &&
    Number.isFinite(value.systemAccounts.escrowBalance) &&
    Number.isFinite(value.systemAccounts.reserveBalance);
}

function migrateLegacyState(legacy, now = new Date()) {
  const fresh = createInitialState(now);
  if (!legacy || !Array.isArray(legacy.members) || !Array.isArray(legacy.offers)) return fresh;

  const members = legacy.members.map((member, index) => ({
    id: member.id || `member_migrated_${index}`,
    name: member.name || `Demo member ${index + 1}`,
    role: member.role || "Community member",
    initials: member.initials || (member.name || "DM").split(" ").map((part) => part[0]).join("").slice(0, 2),
    initialCredits: 10
  }));

  const offers = legacy.offers.map((offer, index) => ({
    ...offer,
    id: offer.id || `offer_migrated_${index}`,
    rating: Number.isFinite(offer.rating) ? offer.rating : 0,
    ratingCount: Number.isFinite(offer.ratingCount) ? offer.ratingCount : 0,
    slotIds: []
  }));

  const slots = createDemoSlots(offers, now);
  return {
    ...fresh,
    members: members.length ? members : fresh.members,
    offers: offers.length ? offers : fresh.offers,
    slots,
    activeMemberId: members.some((m) => m.id === legacy.activeMemberId)
      ? legacy.activeMemberId
      : (members[0]?.id || fresh.activeMemberId)
  };
}

export function loadAppState() {
  if (typeof window === "undefined") return createInitialState();

  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (isValidState(parsed)) return parsed;
      // A malformed v2 record is not silently treated as valid application data.
      console.warn("SkillSwap saved data was invalid. Initial demo data was restored.");
    }

    if (!saved) {
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const migrated = migrateLegacyState(JSON.parse(legacyRaw));
        saveAppState(migrated);
        return migrated;
      }
    }
  } catch (error) {
    console.warn("SkillSwap could not read saved data; initializing a fresh demo.", error);
  }

  const initial = createInitialState();
  saveAppState(initial);
  return initial;
}

export function saveAppState(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("SkillSwap could not save data to localStorage.", error);
    throw new Error("Your browser could not save SkillSwap data. Check available storage.");
  }
}

export function resetStoredDemo() {
  const fresh = createInitialState();
  saveAppState(fresh);
  return fresh;
}

/** Useful for debugging/demo inspection from the browser console. */
export function clearStoredDemo() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  }
}