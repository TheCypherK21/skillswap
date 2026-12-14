import { createId } from "../utils/idGenerator";

export const TRANSACTION_TYPES = Object.freeze({
  BOOKING: "Booking",
  REFUND: "Refund",
  EARNING: "Earning"
});

export const SYSTEM_ACCOUNTS = Object.freeze({
  ESCROW: "Escrow",
  RESERVE: "Reserve"
});

export function getMemberTransactions(state, memberId) {
  return state.transactions
    .filter((transaction) => transaction.memberId === memberId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Wallet balance is derived exclusively from the member's initial allocation
 * and signed transaction ledger. No editable balance is stored.
 */
export function getMemberBalance(state, memberId) {
  const member = state.members.find((item) => item.id === memberId);
  if (!member) return 0;

  return member.initialCredits + state.transactions
    .filter((transaction) => transaction.memberId === memberId)
    .reduce((total, transaction) => total + transaction.amount, 0);
}

export function appendMemberTransaction(state, {
  memberId, type, amount, bookingId, description, timestamp = new Date().toISOString()
}) {
  if (!state.members.some((member) => member.id === memberId)) {
    throw new Error("Cannot create a transaction for an unknown member.");
  }
  if (!Object.values(TRANSACTION_TYPES).includes(type)) {
    throw new Error("Invalid member transaction type.");
  }
  if (!Number.isInteger(amount) || amount === 0) {
    throw new Error("Member transaction amount must be a non-zero integer.");
  }
  if (!bookingId) throw new Error("Every member transaction must reference a booking.");

  const transaction = {
    id: createId("txn"),
    memberId,
    type,
    amount,
    timestamp,
    bookingId,
    description
  };

  return { ...state, transactions: [...state.transactions, transaction] };
}

/** System ledger movements use signed amounts: escrow deposits are positive;
 * escrow payouts/releases are negative; reserve retention is positive.
 */
export function appendSystemEntry(state, {
  account, type, amount, bookingId, description, timestamp = new Date().toISOString()
}) {
  if (!Object.values(SYSTEM_ACCOUNTS).includes(account)) {
    throw new Error("Invalid system ledger account.");
  }
  if (!Number.isInteger(amount) || amount === 0) {
    throw new Error("System ledger amount must be a non-zero integer.");
  }
  if (!bookingId) throw new Error("Every system ledger entry must reference a booking.");

  const entry = {
    id: createId("sys"),
    account,
    type,
    amount,
    timestamp,
    bookingId,
    description
  };

  return { ...state, systemLedger: [...state.systemLedger, entry] };
}

export function getSystemAccountBalance(state, account) {
  return state.systemLedger
    .filter((entry) => entry.account === account)
    .reduce((sum, entry) => sum + entry.amount, 0);
}

export function getMemberLedgerReconciliation(state, memberId) {
  const member = state.members.find((item) => item.id === memberId);
  if (!member) return { ok: false, balance: 0, ledgerBalance: 0 };

  const ledgerBalance = member.initialCredits + state.transactions
    .filter((transaction) => transaction.memberId === memberId)
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return {
    ok: true,
    startingCredits: member.initialCredits,
    ledgerBalance,
    balance: ledgerBalance,
    isNonNegative: ledgerBalance >= 0
  };
}

export function getLedgerReconciliation(state) {
  const memberBalances = state.members.reduce(
    (sum, member) => sum + getMemberBalance(state, member.id), 0
  );
  const escrowBalance = getSystemAccountBalance(state, SYSTEM_ACCOUNTS.ESCROW);
  const reserveBalance = getSystemAccountBalance(state, SYSTEM_ACCOUNTS.RESERVE);
  const initialCredits = state.members.reduce((sum, member) => sum + member.initialCredits, 0);
  const totalCredits = memberBalances + escrowBalance + reserveBalance;

  return {
    initialCredits,
    memberCredits: memberBalances,
    escrowCredits: escrowBalance,
    reserveCredits: reserveBalance,
    totalCredits,
    isBalanced: totalCredits === initialCredits &&
      escrowBalance >= 0 && reserveBalance >= 0 &&
      state.members.every((member) => getMemberBalance(state, member.id) >= 0)
  };
}

/** Refreshes cached account totals for compatibility with the existing state shape.
 * Ledger entries remain the source of truth.
 */
export function syncSystemAccountSnapshots(state) {
  return {
    ...state,
    systemAccounts: {
      escrowBalance: getSystemAccountBalance(state, SYSTEM_ACCOUNTS.ESCROW),
      reserveBalance: getSystemAccountBalance(state, SYSTEM_ACCOUNTS.RESERVE)
    }
  };
}

export function assertAccountingInvariants(state) {
  const reconciliation = getLedgerReconciliation(state);
  if (!reconciliation.isBalanced) {
    throw new Error("Credit accounting invariant failed: member, escrow and reserve credits do not reconcile.");
  }

  for (const booking of state.bookings) {
    const bookingDebits = state.transactions.filter(
      (item) => item.bookingId === booking.id && item.type === TRANSACTION_TYPES.BOOKING
    );
    if (bookingDebits.length !== 1) {
      throw new Error(`Booking ${booking.id} must have exactly one booking debit.`);
    }

    const refunds = state.transactions.filter(
      (item) => item.bookingId === booking.id && item.type === TRANSACTION_TYPES.REFUND
    );
    if (refunds.length > 1) {
      throw new Error(`Booking ${booking.id} has duplicate refunds.`);
    }

    const earnings = state.transactions.filter(
      (item) => item.bookingId === booking.id && item.type === TRANSACTION_TYPES.EARNING
    );
    if (earnings.length > 1) {
      throw new Error(`Booking ${booking.id} has duplicate mentor earnings.`);
    }

    if (booking.status === "Completed" && earnings.length !== 1) {
      throw new Error(`Completed booking ${booking.id} must have exactly one earning.`);
    }
    if (booking.status === "Cancelled" && refunds.length !== 1) {
      // A zero-credit refund is still a ledger event and must be recorded.
      throw new Error(`Cancelled booking ${booking.id} must have exactly one refund record.`);
    }
  }

  return reconciliation;
}
