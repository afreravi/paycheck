/**
 * Rent affordability based on take-home pay.
 *
 * Uses the paycheck engine so the 30% rule is applied to net income, not gross.
 */

const round2RA = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function requireRentDeps(opts) {
  for (const key of ["calculate", "getFederal", "getState"]) {
    if (typeof opts[key] !== "function") {
      throw new Error(`rentAffordability requires opts.${key}`);
    }
  }
}

export function rentAffordability(inputs, opts = {}) {
  requireRentDeps(opts);
  const tax_year = Number(inputs.tax_year ?? 2026);
  const filing_status = inputs.filing_status ?? "single";
  const state = inputs.state || "US-CA";
  const salary = Math.max(0, Number(inputs.annual_salary) || 0);
  const rent = Math.max(0, Number(inputs.rent) || 0);
  const other_debt = Math.max(0, Number(inputs.other_debt) || 0);
  const savings_goal = Math.max(0, Number(inputs.savings_goal) || 0);

  const res = opts.calculate(
    {
      pay_type: "salary",
      annual_salary: salary,
      pay_frequency: "annual",
      filing_status,
      state,
      deductions: [],
      w4: {},
    },
    { federal: opts.getFederal(tax_year), state: opts.getState(state, tax_year) }
  );

  const net_monthly = res.net_annual / 12;
  const thirty_pct = net_monthly * 0.3;
  const after_obligations = net_monthly - other_debt - savings_goal;
  const recommended_max = Math.max(0, Math.min(thirty_pct, after_obligations));
  const rent_to_net = net_monthly > 0 ? rent / net_monthly : 0;
  const remaining = net_monthly - rent - other_debt - savings_goal;
  const affordable = rent <= recommended_max + 0.005;

  return {
    annual_salary: round2RA(salary),
    net_annual: round2RA(res.net_annual),
    net_monthly: round2RA(net_monthly),
    thirty_pct: round2RA(thirty_pct),
    after_obligations: round2RA(after_obligations),
    recommended_max: round2RA(recommended_max),
    rent: round2RA(rent),
    other_debt: round2RA(other_debt),
    savings_goal: round2RA(savings_goal),
    rent_to_net,
    remaining: round2RA(remaining),
    affordable,
    federal_income_tax: round2RA(res.federal_income_tax),
    state_income_tax: round2RA(res.state_income_tax),
    fica: round2RA(res.social_security + res.medicare + res.additional_medicare),
    effective_rate: res.effective_rate,
    state,
    filing_status,
    tax_year,
  };
}
