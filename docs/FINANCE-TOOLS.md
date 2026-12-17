# Finance decision tools

Four standalone finance tools built on the paycheck engine and state tax data. They
are **not WordPress Pages**. The build emits one self-contained HTML file per tool
under `dist/tools/`.

| Tool | File | Core question |
|---|---|---|
| Job Offer Comparison | `job-offer-comparison.html` | Which offer is worth more after take-home pay, benefits and cost of living? |
| Salary Needed to Live | `salary-needed-to-live.html` | What gross salary covers my monthly budget? |
| Rent Affordability | `rent-affordability.html` | How much rent can I afford on take-home pay? |
| Debt Payoff | `debt-payoff.html` | Snowball or avalanche, and when am I debt-free? |

## Source layout

```
src/tools/
  job-offer-comparison.js   pure comparison logic
  salary-needed-to-live.js  reverse paycheck solver
  rent-affordability.js     net-income rent rule
  debt-payoff.js            snowball / avalanche simulator
  finance-tools-ui.js       templates + mount functions
  finance-tools.css         tool-specific styles
tools/build-finance-tools.mjs
```

The pure modules accept the tax engine as dependencies (`calculate`, `getFederal`,
`getState`), so they stay data-free and testable. The UI file is self-contained and is
inlined after the engine in the standalone bundle.

## Job Offer Comparison

For each offer:

- Gross cash = base + bonus + annual equity/RSU value.
- Take-home = engine result for the selected state, filing status and tax year.
- Health premium = pre-tax payroll deduction (reduces income tax and FICA).
- 401(k) match = base × match percentage (employer contribution).
- Commute = monthly cost × 12.
- Total value = take-home + 401(k) match − commute.
- Cost-of-living adjusted value = total value ÷ (index ÷ 100).

The winner is the offer with the highest cost-of-living-adjusted value. Equity and
bonus are treated as ordinary income; the match is assumed on base salary; plan caps,
vesting and local taxes are not modeled.

## Salary Needed to Live

The user enters a monthly budget (rent, groceries, transport, utilities, insurance,
debt, savings, other), a state, filing status and tax year.

1. Annual after-tax target = monthly budget × 12.
2. Binary search over gross salary using the paycheck engine.
3. Round the result up to the next $100.
4. Report the gross, estimated net, federal tax, state tax, FICA and effective rate.

The city field is a label only; no city-level cost data is bundled. This keeps the
tool honest and avoids an unsourced cost-of-living dataset. A city data layer can be
added later without changing the solver.

## Rent Affordability

- Net monthly take-home = annual net ÷ 12.
- 30% rule = net monthly × 0.30.
- Available after obligations = net monthly − other debt − savings goal.
- Recommended maximum = min(30% rule, available after obligations), floored at 0.
- Rent is compared with the recommended maximum; the result also shows rent as a
  percentage of net income and the money left after rent, debt and savings.

## Debt Payoff

Month-by-month simulation:

- Interest accrues on every active balance at APR ÷ 12.
- Every debt gets its minimum payment first.
- The extra payment, plus minimums freed by paid-off debts, goes to the target.
- Snowball targets the smallest balance; avalanche targets the highest APR.
- The simulation runs both strategies and reports months, total interest, total paid,
  payoff order and the recommended strategy.

The model assumes fixed APR, no new charges, on-time payments and no late fees. It
does not model variable rates, balance transfers, or taxes on forgiven debt.

## Build and test

```bash
node tools/build.mjs                  # builds paycheck + WordPress + finance tools
node tools/build-finance-tools.mjs    # builds only dist/tools
npm test                              # logic, invariants and artifact checks
```

`dist/tools/*.html` are self-contained: data, engine, UI and CSS are inlined, and
there are no external requests. They are safe to host anywhere.

## Deployment note

No WordPress pages are created by this repo change. The standalone files are the
deliverable. If the tools are later embedded in WordPress, use the same pattern as the
paycheck calculator: an external ES module plus a page fragment, and keep the tool
page distinct rather than cloning one template across many URLs.

## Limits

- Consumer planning estimate, not payroll, tax, legal or investment advice.
- Simplified state income tax; no local/municipal taxes, state disability or
  paid-leave programs.
- No investment income, capital gains or multi-year projections.
- Cost-of-living is user-provided in the job offer tool and a label in the salary tool.
