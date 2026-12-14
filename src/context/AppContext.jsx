import { createContext, useCallback, useContext, useMemo, useReducer, useRef } from "react";
import { appReducer } from "../state/appReducer";
import { loadAppState, resetStoredDemo, saveAppState } from "../utils/storage";
import {
  getMemberBalance,
  getMemberTransactions,
  getLedgerReconciliation
} from "../services/walletService";
import {
  bookSession as bookSessionService,
  cancelBooking as cancelBookingService,
  completeSession as completeSessionService,
  rateSession as rateSessionService,
  createOffer as createOfferService,
  getOfferSlots as getOfferSlotsService,
  getOpenSlotCount
} from "../services/bookingService";
import { filterOffers as filterOffersService } from "../services/marketplaceService";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadAppState);
  const stateRef = useRef(state);
  stateRef.current = state;

  /**
   * Commit protocol: service computes an immutable next state, localStorage
   * write succeeds, then React receives the new state. Failed operations do
   * not dispatch or partially mutate the current state.
   */
  const commit = useCallback((operation) => {
    let result;
    try {
      result = operation(stateRef.current);
    } catch (error) {
      return { ok: false, error: error.message || "The operation could not be completed." };
    }
    if (!result?.ok) return result;

    try {
      saveAppState(result.state);
    } catch (error) {
      return { ok: false, error: error.message || "Could not save this change." };
    }

    stateRef.current = result.state;
    dispatch({ type: "REPLACE_STATE", state: result.state });
    return result;
  }, []);

  const setActiveMember = useCallback((memberId) => {
    const current = stateRef.current;
    if (!current.members.some((member) => member.id === memberId)) {
      return { ok: false, error: "That demo member does not exist." };
    }
    const next = { ...current, activeMemberId: memberId };
    try {
      saveAppState(next);
    } catch (error) {
      return { ok: false, error: error.message };
    }
    stateRef.current = next;
    dispatch({ type: "REPLACE_STATE", state: next });
    return { ok: true, message: "Demo member switched." };
  }, []);

  // Public operations use the currently selected demo member.
  const bookSession = useCallback((offerId, slotId, now = new Date()) =>
    commit((current) => bookSessionService(
      current, current.activeMemberId, offerId, slotId, now
    )), [commit]);

  const cancelBooking = useCallback((bookingId, now = new Date()) =>
    commit((current) => cancelBookingService(
      current, bookingId, current.activeMemberId, now
    )), [commit]);

  const completeSession = useCallback((bookingId, now = new Date()) =>
    commit((current) => completeSessionService(
      current, bookingId, current.activeMemberId, now
    )), [commit]);

  const rateSession = useCallback((bookingId, rating, now = new Date()) =>
    commit((current) => rateSessionService(
      current, bookingId, current.activeMemberId, rating, now
    )), [commit]);

  const createOffer = useCallback((offerData, now = new Date()) =>
    commit((current) => createOfferService(
      current, current.activeMemberId, offerData, now
    )), [commit]);

  const resetDemo = useCallback(() => {
    try {
      const fresh = resetStoredDemo();
      stateRef.current = fresh;
      dispatch({ type: "REPLACE_STATE", state: fresh });
      return { ok: true, message: "Demo data reset." };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }, []);

  const value = useMemo(() => {
    const members = state.members.map((member) => ({
      ...member,
      balance: getMemberBalance(state, member.id)
    }));
    const offers = state.offers.map((offer) => ({
      ...offer,
      openSlots: getOpenSlotCount(state, offer.id)
    }));
    const activeMember = members.find((member) => member.id === state.activeMemberId) || members[0];

    return {
      ...state,
      members,
      offers,
      activeMember,
      setActiveMember,
      bookSession,
      cancelBooking,
      completeSession,
      rateSession,
      createOffer,
      resetDemo,
      getBalance: (memberId) => getMemberBalance(state, memberId),
      getTransactions: (memberId) => getMemberTransactions(state, memberId),
      getOfferSlots: (offerId) => getOfferSlotsService(state, offerId),
      getLedgerReconciliation: () => getLedgerReconciliation(state),
      filterOffers: (filters) => filterOffersService(state, filters)
    };
  }, [state, setActiveMember, bookSession, cancelBooking, completeSession, rateSession, createOffer, resetDemo]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
}
