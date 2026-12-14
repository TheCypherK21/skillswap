import { initialMembers } from "./initialMembers.js";
import { createInitialOffers } from "./initialOffers.js";
import { createId } from "../utils/idGenerator.js";
import { HOUR_MS, DAY_MS } from "../utils/dateUtils.js";

/**
 * Every offer gets four future slots, including:
 * +90 minutes (late-cancellation demonstration),
 * +4 hours (full-refund demonstration),
 * and two additional dates over the following week.
 * Times are generated from the real initialization time, not hard-coded dates.
 */
export function createDemoSlots(offers, now = new Date()) {
  const offsets = [90 * 60_000, 4 * HOUR_MS, 1 * DAY_MS, 3 * DAY_MS];
  const slots = [];

  offers.forEach((offer) => {
    offsets.forEach((offset, index) => {
      const start = new Date(now.getTime() + offset);
      // Stagger later slots by 30 minutes to provide a wider set of choices.
      start.setTime(start.getTime() + (index > 1 ? index * 30 * 60_000 : 0));
      const slot = {
        id: createId("slot"),
        offerId: offer.id,
        startTime: start.toISOString(),
        bookingId: null
      };
      slots.push(slot);
      offer.slotIds.push(slot.id);
    });
  });

  return slots.filter((slot) => {
    const time = new Date(slot.startTime).getTime();
    return time > now.getTime() && time <= now.getTime() + 7 * DAY_MS;
  });
}

export function createInitialState(now = new Date()) {
  const members = initialMembers.map((member) => ({ ...member, initialCredits: 10 }));
  const offers = createInitialOffers();
  const slots = createDemoSlots(offers, now);

  return {
    schemaVersion: 2,
    createdAt: now.toISOString(),
    activeMemberId: members[0].id,
    members,
    offers,
    slots,
    bookings: [],
    transactions: [],
    systemLedger: [],
    systemAccounts: {
      escrowBalance: 0,
      reserveBalance: 0
    }
  };
}