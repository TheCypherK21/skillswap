import { createId } from "../utils/idGenerator";
import { HOUR_MS, intervalsOverlap, isWithinNextSevenDays, toTimestamp } from "../utils/dateUtils";
import {
  appendMemberTransaction,
  appendSystemEntry,
  getMemberBalance,
  getSystemAccountBalance,
  syncSystemAccountSnapshots,
  assertAccountingInvariants,
  TRANSACTION_TYPES,
  SYSTEM_ACCOUNTS
} from "./walletService";

export const BOOKING_STATUS = Object.freeze({
  BOOKED: "Booked",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled"
});

export const VALID_OFFER_CATEGORIES = Object.freeze([
  "Programming", "Design", "Languages", "Music", "Data",
  "Communication", "Career", "Productivity"
]);

const success = (state, message, data = {}) => ({ ok: true, state, message, ...data });
const failure = (message, code = "VALIDATION_ERROR") => ({ ok: false, error: message, message, code });

function findBooking(state, bookingId) {
  return state.bookings.find((booking) => booking.id === bookingId);
}

function findOffer(state, offerId) {
  return state.offers.find((offer) => offer.id === offerId);
}

function addMemberTxn(state, booking, memberId, type, amount, description, timestamp) {
  return appendMemberTransaction(state, {
    memberId, type, amount, bookingId: booking.id, description, timestamp
  });
}

function addSystemTxn(state, account, type, amount, booking, description, timestamp) {
  return appendSystemEntry(state, {
    account, type, amount, bookingId: booking.id, description, timestamp
  });
}

function finalizeState(next) {
  const withSnapshots = syncSystemAccountSnapshots(next);
  assertAccountingInvariants(withSnapshots);
  return withSnapshots;
}

/**
 * BOOKING
 * Pure state transition. The caller persists `result.state` only when result.ok.
 */
export function bookSession(state, learnerId, offerId, slotId, now = new Date()) {
  const offer = findOffer(state, offerId);
  if (!offer) return failure("This skill offer could not be found.", "OFFER_NOT_FOUND");

  if (offer.mentorId === learnerId) {
    return failure("You cannot book your own skill offer.", "SELF_BOOKING");
  }

  const learner = state.members.find((member) => member.id === learnerId);
  if (!learner) return failure("The selected learner does not exist.", "LEARNER_NOT_FOUND");

  const slot = state.slots.find((item) => item.id === slotId && item.offerId === offerId);
  if (!slot) return failure("This time slot does not belong to the selected offer.", "SLOT_NOT_FOUND");
  if (slot.bookingId) return failure("This slot has already been booked.", "SLOT_UNAVAILABLE");

  const slotStart = toTimestamp(slot.startTime);
  if (slotStart === null || slotStart <= now.getTime()) {
    return failure("This time slot is in the past. Choose a future slot.", "PAST_SLOT");
  }

  if (!Number.isInteger(offer.duration) || ![30, 60].includes(offer.duration)) {
    return failure("This offer has an invalid session duration.", "INVALID_DURATION");
  }
  if (!Number.isInteger(offer.creditCost) || offer.creditCost < 1 || offer.creditCost > 5) {
    return failure("This offer has an invalid credit cost.", "INVALID_CREDIT_COST");
  }

  const learnerBalance = getMemberBalance(state, learnerId);
  if (learnerBalance < offer.creditCost) {
    return failure(`Insufficient credits. You have ${learnerBalance}, but this session costs ${offer.creditCost}.`, "INSUFFICIENT_CREDITS");
  }

  const activeBookings = state.bookings.filter(
    (booking) => booking.learnerId === learnerId && booking.status === BOOKING_STATUS.BOOKED
  );
  if (activeBookings.length >= 3) {
    return failure("You already have 3 active Booked sessions. Complete or cancel one before booking again.", "ACTIVE_BOOKING_LIMIT");
  }

  const overlaps = activeBookings.some((booking) =>
    intervalsOverlap(slot.startTime, offer.duration, booking.startTime, booking.duration)
  );
  if (overlaps) {
    return failure("This session overlaps another Booked session in your schedule.", "TIME_OVERLAP");
  }

  const timestamp = now.toISOString();
  const booking = {
    id: createId("booking"),
    learnerId,
    mentorId: offer.mentorId,
    offerId: offer.id,
    slotId: slot.id,
    startTime: slot.startTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: BOOKING_STATUS.BOOKED,
    createdAt: timestamp,
    rating: null
  };

  let next = {
    ...state,
    bookings: [...state.bookings, booking],
    slots: state.slots.map((item) =>
      item.id === slot.id ? { ...item, bookingId: booking.id } : item
    )
  };

  next = addMemberTxn(
    next, booking, learnerId, TRANSACTION_TYPES.BOOKING, -offer.creditCost,
    `Booked ${offer.title}`, timestamp
  );
  next = addSystemTxn(
    next, SYSTEM_ACCOUNTS.ESCROW, "Booking escrow deposit", offer.creditCost,
    booking, `Held ${offer.creditCost} credits for ${offer.title}`, timestamp
  );
  next = finalizeState(next);

  return success(next, "Booking confirmed. Credits have been moved into escrow.", {
    booking,
    bookingId: booking.id,
    confirmation: {
      bookingId: booking.id,
      offerTitle: offer.title,
      startTime: booking.startTime,
      creditCost: booking.creditCost
    }
  });
}

/**
 * CANCELLATION
 * Full refund at >= 2 hours; otherwise floor(50%).
 * Any retained amount moves from escrow into the reserve ledger.
 */
export function cancelBooking(state, bookingId, learnerId, now = new Date()) {
  const booking = findBooking(state, bookingId);
  if (!booking) return failure("Booking not found.", "BOOKING_NOT_FOUND");
  if (!learnerId || booking.learnerId !== learnerId) {
    return failure("Only the learner who made this booking can cancel it.", "NOT_BOOKING_LEARNER");
  }
  if (booking.status !== BOOKING_STATUS.BOOKED) {
    return failure("Only Booked sessions can be cancelled.", "INVALID_BOOKING_STATUS");
  }

  const start = toTimestamp(booking.startTime);
  if (start === null) {
    return failure("This booking has an invalid start time and cannot be cancelled.", "INVALID_START_TIME");
  }

  // A still-Booked session remains cancellable. If it has started, remainingMs
  // is negative and therefore the late-cancellation 50% rule applies.
  const remainingMs = start - now.getTime();
  const refundAmount = remainingMs >= 2 * HOUR_MS
    ? booking.creditCost
    : Math.floor(booking.creditCost * 0.5);
  const retainedAmount = booking.creditCost - refundAmount;

  const escrowBalance = getSystemAccountBalance(state, SYSTEM_ACCOUNTS.ESCROW);
  if (escrowBalance < booking.creditCost) {
    return failure("Escrow does not contain enough credits to process this cancellation.", "ESCROW_INSUFFICIENT");
  }

  const timestamp = now.toISOString();
  const cancelledBooking = {
    ...booking,
    status: BOOKING_STATUS.CANCELLED,
    cancelledAt: timestamp,
    refundAmount,
    retainedAmount
  };

  let next = {
    ...state,
    bookings: state.bookings.map((item) =>
      item.id === bookingId ? cancelledBooking : item
    ),
    slots: state.slots.map((slot) =>
      slot.id === booking.slotId ? { ...slot, bookingId: null } : slot
    )
  };

  // Record a refund event even when rounded refund amount is zero.
  const refundTransaction = {
    id: createId("txn"),
    memberId: booking.learnerId,
    type: TRANSACTION_TYPES.REFUND,
    amount: refundAmount,
    timestamp,
    bookingId: booking.id,
    description: `Cancellation refund for booking ${booking.id}`
  };
  next = {
    ...next,
    transactions: [...next.transactions, refundTransaction]
  };

  next = addSystemTxn(
    next, SYSTEM_ACCOUNTS.ESCROW, "Cancellation escrow release", -booking.creditCost,
    cancelledBooking, `Released escrow for cancelled booking ${booking.id}`, timestamp
  );

  if (retainedAmount > 0) {
    next = addSystemTxn(
      next, SYSTEM_ACCOUNTS.RESERVE, "Late cancellation reserve", retainedAmount,
      cancelledBooking, `Retained ${retainedAmount} credits from late cancellation`, timestamp
    );
  }

  next = finalizeState(next);
  return success(next, `Booking cancelled. ${refundAmount} credits refunded${retainedAmount ? `; ${retainedAmount} credits moved to reserve` : ""}.`, {
    booking: cancelledBooking,
    refundAmount,
    retainedAmount
  });
}

/**
 * COMPLETION
 * Only the associated mentor may settle the escrow after the scheduled start.
 */
export function completeSession(state, bookingId, mentorId, now = new Date()) {
  const booking = findBooking(state, bookingId);
  if (!booking) return failure("Booking not found.", "BOOKING_NOT_FOUND");
  if (booking.mentorId !== mentorId) {
    return failure("Only the mentor assigned to this session can complete it.", "NOT_BOOKING_MENTOR");
  }
  if (booking.status !== BOOKING_STATUS.BOOKED) {
    return failure("Only Booked sessions can be marked Completed.", "INVALID_BOOKING_STATUS");
  }

  const start = toTimestamp(booking.startTime);
  if (start === null || now.getTime() < start) {
    return failure("You can mark this session Completed only after its scheduled start time.", "SESSION_NOT_STARTED");
  }

  const escrowBalance = getSystemAccountBalance(state, SYSTEM_ACCOUNTS.ESCROW);
  if (escrowBalance < booking.creditCost) {
    return failure("Escrow does not contain enough credits to pay the mentor.", "ESCROW_INSUFFICIENT");
  }

  const timestamp = now.toISOString();
  const completedBooking = {
    ...booking,
    status: BOOKING_STATUS.COMPLETED,
    completedAt: timestamp
  };

  let next = {
    ...state,
    bookings: state.bookings.map((item) =>
      item.id === bookingId ? completedBooking : item
    )
  };

  next = addMemberTxn(
    next, completedBooking, mentorId, TRANSACTION_TYPES.EARNING, booking.creditCost,
    `Earned from completed session ${booking.id}`, timestamp
  );
  next = addSystemTxn(
    next, SYSTEM_ACCOUNTS.ESCROW, "Mentor escrow payout", -booking.creditCost,
    completedBooking, `Transferred ${booking.creditCost} credits to mentor`, timestamp
  );

  next = finalizeState(next);
  return success(next, "Session marked Completed. Credits have been transferred to the mentor.", {
    booking: completedBooking,
    earnedCredits: booking.creditCost
  });
}

/**
 * RATING
 * Stores one rating on the booking and updates the offer's aggregate average.
 */
export function rateSession(state, bookingId, learnerId, rating, now = new Date()) {
  const booking = findBooking(state, bookingId);
  if (!booking) return failure("Booking not found.", "BOOKING_NOT_FOUND");
  if (booking.learnerId !== learnerId) {
    return failure("Only the learner who attended this session can rate it.", "NOT_BOOKING_LEARNER");
  }
  if (booking.status !== BOOKING_STATUS.COMPLETED) {
    return failure("You can rate a session only after it has been Completed.", "SESSION_NOT_COMPLETED");
  }
  if (booking.rating !== null && booking.rating !== undefined) {
    return failure("You have already rated this session.", "DUPLICATE_RATING");
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return failure("Rating must be a whole number between 1 and 5.", "INVALID_RATING");
  }

  const offer = findOffer(state, booking.offerId);
  if (!offer) return failure("The original skill offer could not be found.", "OFFER_NOT_FOUND");

  const count = Number.isInteger(offer.ratingCount) ? offer.ratingCount : 0;
  const average = Number.isFinite(offer.rating) ? offer.rating : 0;
  const nextCount = count + 1;
  const nextAverage = Number((((average * count) + rating) / nextCount).toFixed(2));
  const timestamp = now.toISOString();

  const ratedBooking = { ...booking, rating, ratedAt: timestamp };
  const next = {
    ...state,
    bookings: state.bookings.map((item) =>
      item.id === bookingId ? ratedBooking : item
    ),
    offers: state.offers.map((item) =>
      item.id === offer.id
        ? { ...item, rating: nextAverage, ratingCount: nextCount }
        : item
    )
  };

  return success(next, "Your rating has been submitted.", {
    booking: ratedBooking,
    offer: next.offers.find((item) => item.id === offer.id)
  });
}

/**
 * OFFER CREATION
 * Requires at least one valid future slot within seven days.
 */
export function createOffer(state, mentorId, offerData, now = new Date()) {
  if (!state.members.some((member) => member.id === mentorId)) {
    return failure("The selected mentor does not exist.", "MENTOR_NOT_FOUND");
  }

  const title = String(offerData?.title || "").trim();
  const category = String(offerData?.category || "").trim();
  const level = offerData?.level;
  const duration = Number(offerData?.duration);
  const creditCost = Number(offerData?.creditCost);
  const description = String(offerData?.description || "").trim();
  const slotStartTimes = Array.isArray(offerData?.slotStartTimes)
    ? offerData.slotStartTimes
    : [];

  if (!title) return failure("Enter a skill title.", "EMPTY_TITLE");
  if (!VALID_OFFER_CATEGORIES.includes(category)) return failure("Choose a valid skill category.", "INVALID_CATEGORY");
  if (!["Beginner", "Intermediate", "Advanced"].includes(level)) return failure("Choose a valid skill level.", "INVALID_LEVEL");
  if (![30, 60].includes(duration)) return failure("Duration must be either 30 or 60 minutes.", "INVALID_DURATION");
  if (!Number.isInteger(creditCost) || creditCost < 1 || creditCost > 5) {
    return failure("Credit cost must be a whole number from 1 to 5.", "INVALID_CREDIT_COST");
  }
  if (!description) return failure("Add a short description of what you will teach.", "EMPTY_DESCRIPTION");
  if (slotStartTimes.length < 1) return failure("Add at least one available time slot.", "NO_SLOTS");

  const normalizedTimes = [];
  for (const value of slotStartTimes) {
    if (!isWithinNextSevenDays(value, now)) {
      return failure("Every slot must be in the future and within the next seven days.", "INVALID_SLOT_TIME");
    }
    const normalized = new Date(value).toISOString();
    if (normalizedTimes.includes(normalized)) {
      return failure("An offer cannot contain duplicate time slots.", "DUPLICATE_SLOT");
    }
    normalizedTimes.push(normalized);
  }

  const offerId = createId("offer");
  const slots = normalizedTimes.map((startTime) => ({
    id: createId("slot"),
    offerId,
    startTime,
    bookingId: null
  }));
  const offer = {
    id: offerId,
    mentorId,
    title,
    category,
    level,
    duration,
    creditCost,
    rating: 0,
    ratingCount: 0,
    description,
    icon: offerData.icon || "BookOpen",
    color: offerData.color || "blue",
    slotIds: slots.map((slot) => slot.id)
  };

  return success({
    ...state,
    offers: [offer, ...state.offers],
    slots: [...state.slots, ...slots]
  }, "Skill offer created successfully.", { offer, slots });
}


/** Slot availability is derived from the booking record, never a mutable counter. */
export function getSlotAvailability(state, slot) {
  if (!slot.bookingId) return "Available";
  const booking = findBooking(state, slot.bookingId);
  return booking?.status === BOOKING_STATUS.BOOKED ? "Booked" : "Available";
}

export function getOfferSlots(state, offerId) {
  return state.slots
    .filter((slot) => slot.offerId === offerId)
    .map((slot) => ({
      ...slot,
      availability: getSlotAvailability(state, slot)
    }))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
}

export function getOpenSlotCount(state, offerId) {
  return getOfferSlots(state, offerId)
    .filter((slot) => slot.availability === "Available")
    .length;
}
