import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { calculate } from "../src/engine/calculator.js";
import { getFederal, getState } from "../src/engine/data.js";
import { jobOfferComparison } from "../src/tools/job-offer-comparison.js";
import { salaryNeededToLive } from "../src/tools/salary-needed-to-live.js";
import { rentAffordability } from "../src/tools/rent-affordability.js";
import { debtPayoff } from "../src/tools/debt-payoff.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const opts = { calculate, getFederal, getState };

const close = (actual, expected, tol = 0.02, message = "") =>
  assert.ok(Math.abs(actual - expected) <= tol, `${message} expected ${expected}, got ${actual}`);

const netAnnual = (annual_salary, state, filing_status = "single", tax_year = 2026, health = 0) =>
  calculate(
    {
      pay_type: "salary",
      annual_salary,
      pay_frequency: "annual",
      filing_status,
      state,
      deductions:
        health > 0
          ? [
              {
                type: "health_premium",
                amount: health,
                frequency: "annual",
                reduces_income_tax: true,
                reduces_fica: true,
              },
            ]
          : [],
      w4: {},
    },
    { federal: getFederal(tax_year), state: getState(state, tax_year) }
  ).net_annual;

// ---------------------------------------------------------------------------
// Job offer comparison
// ---------------------------------------------------------------------------

test("job offer comparison: winner, taxes, match, commute and total value", () => {
  const result = jobOfferComparison(
    [
      {
        label: "California offer",
        base: 120000,
        bonus: 10000,
        equity: 20000,
        match_pct: 4,
        health_premium: 2400,
        commute_monthly: 200,
        col_index: 100,
        state: "US-CA",
        pto_days: 15,
      },
      {
        label: "Texas offer",
        base: 125000,
        bonus: 0,
        equity: 0,
        match_pct: 3,
        health_premium: 3000,
        commute_monthly: 0,
        col_index: 100,
        state: "US-TX",
        pto_days: 10,
      },
    ],
    { ...opts, tax_year: 2026, filing_status: "single" }
  );

  const [a, b] = result.offers;
  assert.equal(a.gross, 150000);
  assert.equal(b.gross, 125000);
  close(a.net, netAnnual(150000, "US-CA", "single", 2026, 2400), 0.02, "CA net");
  close(b.net, netAnnual(125000, "US-TX", "single", 2026, 3000), 0.02, "TX net");
  assert.ok(a.taxes > b.taxes, "California should withhold more than Texas at these incomes");
  assert.equal(a.match, 4800);
  assert.equal(b.match, 3750);
  assert.equal(a.commute, 2400);
  assert.equal(b.commute, 0);
  close(a.total, a.net + a.match - a.commute, 0.02, "CA total");
  close(b.total, b.net + b.match - b.commute, 0.02, "TX total");
  assert.equal(result.winner, "California offer");
  assert.equal(result.winner_index, 0);
  assert.ok(a.adjusted > b.adjusted);
});

test("job offer comparison: cost-of-living index can change the winner", () => {
  const result = jobOfferComparison(
    [
      { label: "A", base: 120000, col_index: 100, state: "US-TX" },
      { label: "B", base: 130000, col_index: 150, state: "US-TX" },
    ],
    { ...opts, tax_year: 2026, filing_status: "single" }
  );
  assert.equal(result.winner, "A");
  assert.ok(result.offers[1].adjusted < result.offers[0].adjusted);
});

test("job offer comparison: empty input is safe", () => {
  const result = jobOfferComparison([], opts);
  assert.deepEqual(result.offers, []);
  assert.equal(result.winner, null);
  assert.equal(result.winner_index, null);
});

test("job offer comparison: missing dependencies throw", () => {
  assert.throws(() => jobOfferComparison([], {}), /requires opts.calculate/);
});

// ---------------------------------------------------------------------------
// Salary needed to live
// ---------------------------------------------------------------------------

test("salary needed: finds the lowest gross that covers the budget", () => {
  const inputs = {
    rent: 1800,
    groceries: 500,
    transport: 300,
    utilities: 200,
    insurance: 200,
    debt: 300,
    savings: 500,
    other: 200,
    state: "US-CA",
    filing_status: "single",
    tax_year: 2026,
    city: "San Francisco, CA",
  };
  const result = salaryNeededToLive(inputs, opts);

  assert.equal(result.monthly, 4000);
  assert.equal(result.target_annual, 48000);
  assert.ok(result.gross_annual > 0);
  assert.ok(result.net_annual >= result.target_annual - 0.02);
  assert.ok(result.gross_annual % 100 === 0, "gross should be rounded to $100");
  assert.ok(
    netAnnual(result.gross_annual - 100, "US-CA") < result.target_annual,
    "one $100 step lower should not cover the budget"
  );
  assert.equal(result.city, "San Francisco, CA");
  assert.equal(result.capped, false);
});

test("salary needed: no-income-tax state needs less gross", () => {
  const base = {
    rent: 2000,
    groceries: 500,
    transport: 300,
    utilities: 200,
    insurance: 200,
    debt: 0,
    savings: 500,
    other: 0,
    filing_status: "single",
    tax_year: 2026,
  };
  const ca = salaryNeededToLive({ ...base, state: "US-CA" }, opts);
  const tx = salaryNeededToLive({ ...base, state: "US-TX" }, opts);
  assert.ok(tx.gross_annual < ca.gross_annual);
  assert.equal(tx.state_income_tax, 0);
});

test("salary needed: zero budget and capped high budget", () => {
  const zero = salaryNeededToLive(
    { rent: 0, state: "US-TX", filing_status: "single", tax_year: 2026 },
    opts
  );
  assert.equal(zero.gross_annual, 0);
  assert.equal(zero.net_annual, 0);
  assert.equal(zero.capped, false);

  const high = salaryNeededToLive(
    { rent: 1000000, state: "US-TX", filing_status: "single", tax_year: 2026 },
    opts
  );
  assert.equal(high.capped, true);
  assert.ok(high.gross_annual > 0);
});

// ---------------------------------------------------------------------------
// Rent affordability
// ---------------------------------------------------------------------------

test("rent affordability: 30% rule is applied to net income", () => {
  const result = rentAffordability(
    {
      annual_salary: 100000,
      rent: 2200,
      other_debt: 300,
      savings_goal: 500,
      state: "US-CA",
      filing_status: "single",
      tax_year: 2026,
    },
    opts
  );
  close(result.net_monthly, netAnnual(100000, "US-CA") / 12, 0.02, "net monthly");
  close(result.thirty_pct, result.net_monthly * 0.3, 0.02, "30% rule");
  close(
    result.recommended_max,
    Math.max(0, Math.min(result.thirty_pct, result.after_obligations)),
    0.02,
    "recommended max"
  );
  assert.equal(result.affordable, false, "rent above the recommended maximum");
  close(result.remaining, result.net_monthly - 2200 - 300 - 500, 0.02, "remaining");
});

test("rent affordability: lower rent passes and zero income is safe", () => {
  const ok = rentAffordability(
    {
      annual_salary: 100000,
      rent: 1500,
      other_debt: 300,
      savings_goal: 500,
      state: "US-CA",
      filing_status: "single",
      tax_year: 2026,
    },
    opts
  );
  assert.equal(ok.affordable, true);

  const zero = rentAffordability(
    { annual_salary: 0, rent: 100, state: "US-TX", filing_status: "single", tax_year: 2026 },
    opts
  );
  assert.equal(zero.net_monthly, 0);
  assert.equal(zero.recommended_max, 0);
  assert.equal(zero.affordable, false);
});

// ---------------------------------------------------------------------------
// Debt payoff
// ---------------------------------------------------------------------------

test("debt payoff: snowball and avalanche differ and avalanche saves interest", () => {
  const result = debtPayoff({
    debts: [
      { name: "Low APR", balance: 5000, apr: 5, minimum: 100 },
      { name: "High APR", balance: 8000, apr: 22, minimum: 180 },
    ],
    extra: 300,
  });

  assert.equal(result.snowball.order[0].name, "Low APR");
  assert.equal(result.avalanche.order[0].name, "High APR");
  assert.ok(result.avalanche.total_interest < result.snowball.total_interest);
  assert.ok(result.interest_saved > 0);
  assert.equal(result.recommended, "avalanche");
  close(
    result.snowball.total_paid,
    result.snowball.total_interest + 13000,
    0.02,
    "snowball total paid = principal + interest"
  );
  close(
    result.avalanche.total_paid,
    result.avalanche.total_interest + 13000,
    0.02,
    "avalanche total paid = principal + interest"
  );
});

test("debt payoff: minimum-only payments can leave strategies equal", () => {
  const result = debtPayoff({
    debts: [
      { name: "Low APR", balance: 5000, apr: 5, minimum: 100 },
      { name: "High APR", balance: 8000, apr: 22, minimum: 180 },
    ],
    extra: 0,
  });
  assert.equal(result.interest_saved, 0);
  assert.equal(result.months_saved, 0);
  assert.equal(result.recommended, "snowball");
});

test("debt payoff: no debts, negative values and minimum-only negative amortization", () => {
  const empty = debtPayoff({ debts: [], extra: 100 });
  assert.equal(empty.snowball.months, 0);
  assert.equal(empty.snowball.paid_off, true);
  assert.equal(empty.recommended, null);

  const negative = debtPayoff({
    debts: [{ name: "Bad", balance: -1, apr: 10, minimum: 10 }],
    extra: -5,
  });
  assert.equal(negative.snowball.months, 0);
  assert.equal(negative.extra, 0);

  const underwater = debtPayoff({
    debts: [{ name: "Underwater", balance: 1000, apr: 100, minimum: 10 }],
    extra: 0,
  });
  assert.equal(underwater.snowball.paid_off, false);
  assert.ok(underwater.snowball.remaining > 1000);
});

test("debt payoff: extra payment shortens the payoff", () => {
  const debts = [
    { name: "Card", balance: 5000, apr: 22, minimum: 100 },
    { name: "Loan", balance: 8000, apr: 11, minimum: 180 },
  ];
  const slow = debtPayoff({ debts, extra: 0 });
  const fast = debtPayoff({ debts, extra: 500 });
  assert.ok(fast.snowball.months < slow.snowball.months);
  assert.ok(fast.snowball.total_interest < slow.snowball.total_interest);
});

// ---------------------------------------------------------------------------
// Built artifacts
// ---------------------------------------------------------------------------

const DIST = join(__dirname, "..", "dist", "tools");
const built = existsSync(join(DIST, "job-offer-comparison.html"));

const ARTIFACTS = [
  ["job-offer-comparison", "mountJobOffer"],
  ["salary-needed-to-live", "mountSalaryNeeded"],
  ["rent-affordability", "mountRentAffordability"],
  ["debt-payoff", "mountDebtPayoff"],
];

test("finance tools build emits four standalone pages", { skip: !built }, () => {
  for (const [id, mount] of ARTIFACTS) {
    const html = readFileSync(join(DIST, `${id}.html`), "utf8");
    assert.match(html, /<!doctype html>/i, `${id}: not a full document`);
    assert.match(html, new RegExp(`<main id="${id}"`), `${id}: mount target missing`);
    assert.match(html, /<script type="module">/, `${id}: module script missing`);
    assert.match(html, new RegExp(`${mount}\\(document\\.getElementById\\("${id}"\\)`), `${id}: mount call missing`);
    assert.ok(!/https?:\/\/(cdn|unpkg|jsdelivr|fonts\.googleapis)/i.test(html), `${id}: external CDN`);
  }
});
