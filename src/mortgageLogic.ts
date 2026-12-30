export interface PaymentRow {
  remaining: number;
  interest: number;
  payment: number;
  nowRemaining: number;
}

export type PaymentsTable =
  | { status: "paidOff"; rows: PaymentRow[] }
  | { status: "neverPaidOff" } // the payment doesn't cover the monthly interest
  | { status: "tooLong" }; // not paid off within MAX_PAYMENTS

export const MAX_PAYMENTS = 10_000;

/**
 * Parse a typed amount such as "1169.18", "200,000" or "£200,000".
 * @returns the amount, or NaN if the text isn't a non-negative number
 */
export function parseAmount(text: string): number {
  const amount = text.trim().replace(/^£\s*/, "");
  // Commas are only accepted as thousands separators, so "1169,18" is rejected
  // rather than being read as 116918.
  const isValid = /^(\d+|\d{1,3}(,\d{3})+)?(\.\d*)?$/.test(amount);
  return isValid && /\d/.test(amount)
    ? Number(amount.replace(/,/g, ""))
    : NaN;
}

/**
 *
 * @param principal the mortgage amount borrowed
 * @param r the multiplier for the monthly interest rate. E.g if your mortgage rate is 12%, this would be 1.01
 * @param n the number of repayments (your mortgage length in years * 12). Must be at least 1
 * @returns
 */
export function calculateMortgage(principal: number, r: number, n: number) {
  // With no interest the general formula is 0/0, so just split the principal.
  const monthlyCost =
    r === 1 ? principal / n : (principal * (r - 1)) / (1 - r ** -n);

  return { monthlyCost, totalAmountPayable: monthlyCost * n, r };
}

/**
 *
 * @param principal the mortgage amount borrowed
 * @param r the multiplier for the monthly interest rate. E.g if your mortgage rate is 12%, this would be 1.01
 * @param payment the amount to be paid monthly
 */
export function generatePaymentsTable(
  principal: number,
  r: number,
  payment: number
): PaymentsTable {
  if (principal > 0 && payment <= principal * (r - 1)) {
    return { status: "neverPaidOff" };
  }

  const rows: PaymentRow[] = [];
  let remaining = principal;
  // The most that could be left over purely because the payment was rounded to
  // the nearest penny: up to half a penny a month, plus interest on it.
  let roundingShortfall = 0;

  while (remaining > 0) {
    if (rows.length === MAX_PAYMENTS) {
      return { status: "tooLong" };
    }
    const interest = (r - 1) * remaining;
    const owed = remaining + interest;
    roundingShortfall = roundingShortfall * r + 0.005;

    // Capped so that on small loans it can't swallow a genuine payment.
    const allowance = Math.min(roundingShortfall, payment * 0.1);

    // The final payment clears whatever is owed, including any rounding
    // shortfall, rather than overpaying or running on for an extra month.
    const isFinal = owed <= payment + allowance;
    const actualPayment = isFinal ? owed : payment;
    const nowRemaining = isFinal ? 0 : owed - payment;

    rows.push({ remaining, interest, payment: actualPayment, nowRemaining });
    remaining = nowRemaining;
  }

  return { status: "paidOff", rows };
}
