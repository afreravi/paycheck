/**
 * Job offer comparison.
 *
 * Compares offers on take-home pay, employer 401(k) match, commute cost, and an
 * optional cost-of-living index. This is a planning estimate, not payroll or
 * tax advice.
 */

const round2JO = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function requireJobDeps(opts) {
  for (const key of ["calculate", "getFederal", "getState"]) {
    if (typeof opts[key] !== "function") {
      throw new Error(`jobOfferComparison requires opts.${key}`);
    }
  }
}

/**
 * @param {Array<object>} offers
 * @param {object} opts { calculate, getFederal, getState, tax_year, filing_status }
 * @returns {object} { offers, winner, winner_index, tax_year, filing_status }
 */
export function jobOfferComparison(offers, opts = {}) {
  requireJobDeps(opts);
  const tax_year = Number(opts.tax_year ?? 2026);
  const filing_status = opts.filing_status ?? "single";
  const federal = opts.getFederal(tax_year);

  const results = (offers ?? []).map((offer, index) => {
    const base = Math.max(0, Number(offer.base) || 0);
    const bonus = Math.max(0, Number(offer.bonus) || 0);
    const equity = Math.max(0, Number(offer.equity) || 0);
    const gross = base + bonus + equity;
    const health = Math.max(0, Number(offer.health_premium) || 0);
    const match_pct = Math.max(0, Number(offer.match_pct) || 0);
    const commute = Math.max(0, Number(offer.commute_monthly) || 0) * 12;
    const col_index = Number(offer.col_index) > 0 ? Number(offer.col_index) : 100;
    const state = offer.state || "US-CA";
    const pto_days = Math.max(0, Number(offer.pto_days) || 0);

    const deductions = health > 0
      ? [{ type: "health_premium", amount: health, frequency: "annual", reduces_income_tax: true, reduces_fica: true }]
      : [];

    const res = opts.calculate(
      {
        pay_type: "salary",
        annual_salary: gross,
        pay_frequency: "annual",
        filing_status,
        state,
        deductions,
        w4: {},
      },
      { federal, state: opts.getState(state, tax_year) }
    );

    const taxes = round2JO(
      res.federal_income_tax +
        res.social_security +
        res.medicare +
        res.additional_medicare +
        res.state_income_tax
    );
    const match = round2JO(base * (match_pct / 100));
    const net = round2JO(res.net_annual);
    const total = round2JO(net + match - commute);
    const adjusted = round2JO(total / (col_index / 100));

    return {
      index,
      label: offer.label || `Offer ${index + 1}`,
      state,
      base: round2JO(base),
      bonus: round2JO(bonus),
      equity: round2JO(equity),
      gross: round2JO(gross),
      health_premium: round2JO(health),
      taxes,
      net,
      match_pct,
      match,
      commute: round2JO(commute),
      total,
      col_index,
      adjusted,
      pto_days,
      effective_rate: res.effective_rate,
      marginal_rate: res.marginal_rate,
    };
  });

  let winner = null;
  for (const r of results) {
    if (!winner || r.adjusted > winner.adjusted) winner = r;
  }

  return {
    offers: results,
    winner: winner ? winner.label : null,
    winner_index: winner ? winner.index : null,
    tax_year,
    filing_status,
    assumptions: [
      "Equity and bonus are treated as ordinary income in the year shown.",
      "The 401(k) match is an employer contribution on base salary; verify the plan cap and vesting.",
      "The health premium is treated as a pre-tax payroll deduction.",
      "Commute is a monthly cash cost multiplied by 12.",
      "The cost-of-living index is a relative index (100 = national baseline); adjust it to your situation.",
    ],
  };
}
