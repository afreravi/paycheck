/**
 * Salary needed to live.
 *
 * Takes a monthly budget and solves for the gross salary that produces the
 * required after-tax income in a given state. The tax engine is injected so
 * this file stays data-free and testable.
 */

const round2SN = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const MAX_GROSS = 10_000_000;
const BUDGET_KEYS = ["rent", "groceries", "transport", "utilities", "insurance", "debt", "savings", "other"];

function requireSalaryDeps(opts) {
  for (const key of ["calculate", "getFederal", "getState"]) {
    if (typeof opts[key] !== "function") {
      throw new Error(`salaryNeededToLive requires opts.${key}`);
    }
  }
}

export { BUDGET_KEYS };

/**
 * @param {object} inputs monthly budget + state/filing/city/tax_year
 * @param {object} opts { calculate, getFederal, getState }
 * @returns {object}
 */
export function salaryNeededToLive(inputs, opts = {}) {
  requireSalaryDeps(opts);
  const tax_year = Number(inputs.tax_year ?? 2026);
  const filing_status = inputs.filing_status ?? "single";
  const state = inputs.state || "US-CA";
  const city = String(inputs.city || "").trim();

  const monthly = BUDGET_KEYS.reduce((sum, key) => sum + Math.max(0, Number(inputs[key]) || 0), 0);
  const target_annual = monthly * 12;
  const federal = opts.getFederal(tax_year);
  const stateData = opts.getState(state, tax_year);

  const baseInput = {
    pay_type: "salary",
    pay_frequency: "annual",
    filing_status,
    state,
    deductions: [],
    w4: {},
  };
  const resultAt = (gross) =>
    opts.calculate({ ...baseInput, annual_salary: gross }, { federal, state: stateData });

  const netAt = (gross) => resultAt(gross).net_annual;

  if (target_annual <= 0) {
    return {
      monthly: 0,
      target_annual: 0,
      gross_annual: 0,
      gross_monthly: 0,
      net_annual: 0,
      net_monthly: 0,
      federal_income_tax: 0,
      state_income_tax: 0,
      fica: 0,
      effective_rate: 0,
      capped: false,
      city,
      state,
      filing_status,
      tax_year,
      trace: [],
    };
  }

  let lo = 0;
  let hi = MAX_GROSS;
  for (let i = 0; i < 60; i += 1) {
    const mid = (lo + hi) / 2;
    if (netAt(mid) >= target_annual) hi = mid;
    else lo = mid;
  }

  let gross = Math.ceil(hi / 100) * 100;
  let guard = 0;
  while (gross < MAX_GROSS && netAt(gross) < target_annual && guard < 1000) {
    gross += 100;
    guard += 1;
  }

  const capped = netAt(MAX_GROSS) < target_annual;
  if (capped) gross = MAX_GROSS;

  const res = resultAt(gross);
  return {
    monthly: round2SN(monthly),
    target_annual: round2SN(target_annual),
    gross_annual: round2SN(gross),
    gross_monthly: round2SN(gross / 12),
    net_annual: round2SN(res.net_annual),
    net_monthly: round2SN(res.net_annual / 12),
    federal_income_tax: round2SN(res.federal_income_tax),
    state_income_tax: round2SN(res.state_income_tax),
    fica: round2SN(res.social_security + res.medicare + res.additional_medicare),
    effective_rate: res.effective_rate,
    capped,
    city,
    state,
    filing_status,
    tax_year,
    trace: res.trace,
  };
}
