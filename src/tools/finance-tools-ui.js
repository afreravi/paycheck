/**
 * Finance decision tool UIs.
 *
 * Self-contained (no imports) so tools/build-finance-tools.mjs can inline it
 * after the pure calculators. The mount functions receive the tax engine as
 * dependencies, matching the paycheck calculator's pattern.
 */

const fmt = (n) =>
  Number(n || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

const pct = (n) => `${(Number(n || 0) * 100).toFixed(1)}%`;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));

const FILING = [
  ["single", "Single"],
  ["mfj", "Married filing jointly"],
  ["mfs", "Married filing separately"],
  ["hoh", "Head of household"],
];

const taxYearOptions = (selected = 2026) =>
  [2026, 2025]
    .map((y) => `<option value="${y}"${y === Number(selected) ? " selected" : ""}>${y}</option>`)
    .join("\n            ");

const filingOptions = (selected = "single") =>
  FILING.map(([v, l]) => `<option value="${v}"${v === selected ? " selected" : ""}>${l}</option>`).join("\n            ");

const stateOptions = (states, selected = "US-CA") =>
  states
    .map((s) => `<option value="${s.code}"${s.code === selected ? " selected" : ""}>${s.name}</option>`)
    .join("\n            ");

const field = (col, inner) => `      <div class="${col} pc-field mb-3">
        <div class="form-group mb-0">
${inner}
        </div>
      </div>`;

const input = (id, name, label, opts = {}) => `          <label for="${id}">${label}</label>
          <div class="input-group">
            ${opts.prepend ? `<div class="input-group-prepend"><span class="input-group-text">${opts.prepend}</span></div>` : ""}
            <input class="form-control" id="${id}" name="${name}" type="number"
              min="${opts.min ?? 0}" step="${opts.step ?? "any"}" value="${opts.value ?? ""}"
              inputmode="decimal"${opts.placeholder ? ` placeholder="${opts.placeholder}"` : ""} />
            ${opts.append ? `<div class="input-group-append"><span class="input-group-text">${opts.append}</span></div>` : ""}
          </div>
          ${opts.help ? `<small class="form-text text-muted">${opts.help}</small>` : ""}`;

const text = (id, name, label, opts = {}) => `          <label for="${id}">${label}</label>
          <input class="form-control" id="${id}" name="${name}" type="text" value="${opts.value ?? ""}"${opts.placeholder ? ` placeholder="${opts.placeholder}"` : ""} />`;

const select = (id, name, label, options) => `          <label for="${id}">${label}</label>
          <select class="custom-select" id="${id}" name="${name}">
            ${options}
          </select>`;

const note = (html) => `<p class="ft-note small text-muted mt-2 mb-0">${html}</p>`;
const disclaimer = (html) => `<p class="ft-disclaimer small text-muted mt-3 mb-0">${html}</p>`;

const readNum = (form, name) => Number(form.elements[name]?.value || 0);
const readStr = (form, name) => String(form.elements[name]?.value || "");

const dateFromMonths = (months) => {
  if (!months) return "Already debt-free";
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

const traceList = (trace) =>
  (trace || [])
    .map(
      (t) =>
        `<li><span class="pc-trace-label">${t.label}</span> <code>${t.formula}</code> = <strong>${fmt(
          t.result
        )}</strong></li>`
    )
    .join("");

const resultTable = (rows) => `<div class="table-responsive">
      <table class="table table-sm table-striped ft-table">
        <tbody>
${rows
  .map(
    ([label, key0, key1, cls = ""]) =>
      `<tr class="${cls}"><th>${label}</th><td class="text-right" data-out="${key0}"></td><td class="text-right" data-out="${key1}"></td></tr>`
  )
  .join("\n")}
        </tbody>
      </table>
    </div>`;

// ---------------------------------------------------------------------------
// Job offer comparison
// ---------------------------------------------------------------------------

function jobOfferFields(i, states) {
  const isA = i === 0;
  const prefix = `offer_${i}`;
  const state = isA ? "US-CA" : "US-TX";
  const defaults = isA
    ? { base: 120000, bonus: 10000, equity: 20000, match: 4, health: 2400, commute: 200, col: 100, pto: 15 }
    : { base: 125000, bonus: 0, equity: 0, match: 3, health: 3000, commute: 0, col: 100, pto: 10 };
  return `<div class="ft-card ft-offer">
    <h3 class="h6 font-weight-bold text-uppercase section-kicker mb-2">Offer ${isA ? "A" : "B"}</h3>
    <div class="row">
      ${field("col-12 col-md-6", text(`jo-${i}-label`, `${prefix}_label`, "Label", { value: isA ? "Offer A" : "Offer B" }))}
      ${field("col-12 col-md-6", select(`jo-${i}-state`, `${prefix}_state`, "State", stateOptions(states, state)))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", input(`jo-${i}-base`, `${prefix}_base`, "Base salary", { value: defaults.base, step: "1000", prepend: "$" }))}
      ${field("col-12 col-md-6", input(`jo-${i}-bonus`, `${prefix}_bonus`, "Annual bonus", { value: defaults.bonus, step: "500", prepend: "$" }))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", input(`jo-${i}-equity`, `${prefix}_equity`, "Annual equity / RSU value", { value: defaults.equity, step: "500", prepend: "$" }))}
      ${field("col-12 col-md-6", input(`jo-${i}-match`, `${prefix}_match_pct`, "401(k) match", { value: defaults.match, step: "0.1", append: "% of base" }))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", input(`jo-${i}-health`, `${prefix}_health_premium`, "Health premium", { value: defaults.health, step: "100", prepend: "$", append: "/ yr" }))}
      ${field("col-12 col-md-6", input(`jo-${i}-commute`, `${prefix}_commute_monthly`, "Commute cost", { value: defaults.commute, step: "10", prepend: "$", append: "/ mo" }))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", input(`jo-${i}-col`, `${prefix}_col_index`, "Cost-of-living index", { value: defaults.col, step: "1", help: "100 = national baseline" }))}
      ${field("col-12 col-md-6", input(`jo-${i}-pto`, `${prefix}_pto_days`, "PTO days", { value: defaults.pto, step: "1", append: "days" }))}
    </div>
  </div>`;
}

export function jobOfferTemplate(states) {
  return `
  <form class="ft-form jo" novalidate>
    <div class="row">
      ${field("col-12 col-md-6", select("jo-tax-year", "tax_year", "Tax year", taxYearOptions()))}
      ${field("col-12 col-md-6", select("jo-filing", "filing_status", "Filing status", filingOptions()))}
    </div>
    <div class="ft-grid ft-grid-2">
      ${jobOfferFields(0, states)}
      ${jobOfferFields(1, states)}
    </div>
    <button type="submit" class="btn btn-brand btn-lg btn-block mt-3">Compare offers</button>
  </form>

  <section class="ft-result mt-4" hidden aria-live="polite">
    <div class="stat-tile mb-4">
      <span class="stat-label">Better offer after take-home, match, commute and cost of living</span>
      <strong class="stat-value" data-out="jo-winner">&mdash;</strong>
      <span class="stat-note" data-out="jo-winner-note">&mdash;</span>
    </div>
    ${resultTable([
      ["Gross cash", "jo-0-gross", "jo-1-gross"],
      ["Estimated taxes", "jo-0-taxes", "jo-1-taxes"],
      ["Net take-home", "jo-0-net", "jo-1-net"],
      ["401(k) match", "jo-0-match", "jo-1-match"],
      ["Commute cost", "jo-0-commute", "jo-1-commute"],
      ["Total value", "jo-0-total", "jo-1-total", "pc-total"],
      ["Cost-of-living adjusted", "jo-0-adjusted", "jo-1-adjusted", "pc-total"],
      ["PTO days", "jo-0-pto", "jo-1-pto"],
    ])}
    <details class="pc-math mt-3">
      <summary>How this is compared</summary>
      <ul class="small mt-2 mb-0" data-out="jo-assumptions"></ul>
    </details>
    ${disclaimer(
      "This is a planning estimate. Equity and bonus are treated as ordinary income, the 401(k) match is assumed on base salary, and the health premium is treated as a pre-tax deduction. Verify plan caps, vesting, local taxes, and your actual payroll withholding."
    )}
  </section>`;
}

export function mountJobOffer(root, deps) {
  if (!root.querySelector("form.jo")) {
    root.innerHTML = jobOfferTemplate(deps.getStateList());
  }
  const form = root.querySelector("form.jo");
  const result = root.querySelector(".ft-result");
  const set = (key, value) => {
    const el = result.querySelector(`[data-out="${key}"]`);
    if (el) el.textContent = value;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const taxYear = readNum(form, "tax_year") || 2026;
    const filing = readStr(form, "filing_status") || "single";
    const offers = [0, 1].map((i) => ({
      label: readStr(form, `offer_${i}_label`) || `Offer ${i + 1}`,
      state: readStr(form, `offer_${i}_state`) || "US-CA",
      base: readNum(form, `offer_${i}_base`),
      bonus: readNum(form, `offer_${i}_bonus`),
      equity: readNum(form, `offer_${i}_equity`),
      match_pct: readNum(form, `offer_${i}_match_pct`),
      health_premium: readNum(form, `offer_${i}_health_premium`),
      commute_monthly: readNum(form, `offer_${i}_commute_monthly`),
      col_index: readNum(form, `offer_${i}_col_index`) || 100,
      pto_days: readNum(form, `offer_${i}_pto_days`),
    }));

    const data = jobOfferComparison(offers, {
      calculate: deps.calculate,
      getFederal: deps.getFederal,
      getState: deps.getState,
      tax_year: taxYear,
      filing_status: filing,
    });

    set("jo-winner", data.winner || "No offers");
    const winner = data.offers[data.winner_index];
    const runnerUp = data.offers.find((o) => o.index !== data.winner_index);
    set(
      "jo-winner-note",
      winner && runnerUp
        ? `${winner.label} is ${fmt(winner.adjusted - runnerUp.adjusted)} ahead after cost of living.`
        : "Enter two offers to compare."
    );
    set("jo-name-0", data.offers[0]?.label || "Offer A");
    set("jo-name-1", data.offers[1]?.label || "Offer B");
    for (const o of data.offers) {
      set(`jo-${o.index}-gross`, fmt(o.gross));
      set(`jo-${o.index}-taxes`, fmt(o.taxes));
      set(`jo-${o.index}-net`, fmt(o.net));
      set(`jo-${o.index}-match`, fmt(o.match));
      set(`jo-${o.index}-commute`, fmt(o.commute));
      set(`jo-${o.index}-total`, fmt(o.total));
      set(`jo-${o.index}-adjusted`, fmt(o.adjusted));
      set(`jo-${o.index}-pto`, `${o.pto_days} days`);
    }
    result.querySelector('[data-out="jo-assumptions"]').innerHTML = data.assumptions
      .map((a) => `<li>${a}</li>`)
      .join("");
    result.hidden = false;
  });
}

// ---------------------------------------------------------------------------
// Salary needed to live
// ---------------------------------------------------------------------------

export function salaryNeededTemplate(states) {
  const budget = [
    ["rent", "Rent / mortgage", 1800],
    ["groceries", "Groceries", 500],
    ["transport", "Transport", 300],
    ["utilities", "Utilities", 200],
    ["insurance", "Insurance", 200],
    ["debt", "Debt payments", 300],
    ["savings", "Savings goal", 500],
    ["other", "Other", 200],
  ];
  return `
  <form class="ft-form sn" novalidate>
    <div class="row">
      ${field("col-12 col-md-4", select("sn-tax-year", "tax_year", "Tax year", taxYearOptions()))}
      ${field("col-12 col-md-4", select("sn-filing", "filing_status", "Filing status", filingOptions()))}
      ${field("col-12 col-md-4", select("sn-state", "state", "State", stateOptions(states)))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", text("sn-city", "city", "City (optional)", { value: "San Francisco, CA", placeholder: "e.g. Austin, TX" }))}
    </div>
    <h3 class="h6 font-weight-bold text-uppercase section-kicker mb-2">Monthly budget</h3>
    <div class="row">
      ${budget
        .map(([key, label, value]) =>
          field("col-12 col-md-4", input(`sn-${key}`, key, label, { value, step: "10", prepend: "$", append: "/ mo" }))
        )
        .join("\n")}
    </div>
    <button type="submit" class="btn btn-brand btn-lg btn-block mt-3">Find the salary I need</button>
  </form>

  <section class="ft-result mt-4" hidden aria-live="polite">
    <div class="stat-tile mb-4">
      <span class="stat-label">Gross salary needed <span data-out="sn-city"></span></span>
      <strong class="stat-value" data-out="sn-gross">&mdash;</strong>
      <span class="stat-note" data-out="sn-gross-monthly">&mdash;</span>
    </div>
    <div class="table-responsive">
      <table class="table table-sm table-striped ft-table">
        <tbody>
          <tr><th>Monthly budget</th><td class="text-right" data-out="sn-monthly"></td></tr>
          <tr><th>Annual after-tax target</th><td class="text-right" data-out="sn-target"></td></tr>
          <tr><th>Estimated net after tax</th><td class="text-right" data-out="sn-net"></td></tr>
          <tr><th>Federal income tax</th><td class="text-right" data-out="sn-federal"></td></tr>
          <tr><th>State income tax</th><td class="text-right" data-out="sn-state-tax"></td></tr>
          <tr><th>Social Security + Medicare</th><td class="text-right" data-out="sn-fica"></td></tr>
          <tr><th>Effective tax rate</th><td class="text-right" data-out="sn-rate"></td></tr>
        </tbody>
      </table>
    </div>
    <p class="ft-bad small font-weight-bold mt-3 mb-0" data-out="sn-capped" hidden></p>
    <details class="pc-math mt-3">
      <summary>Show the math</summary>
      <ol data-out="sn-trace"></ol>
    </details>
    ${disclaimer(
      "The result is the lowest gross salary (rounded up to the next $100) that covers the monthly budget after federal income tax, FICA, and simplified state income tax. It does not include local taxes, paid-leave deductions, or investment income."
    )}
  </section>`;
}

export function mountSalaryNeeded(root, deps) {
  if (!root.querySelector("form.sn")) {
    root.innerHTML = salaryNeededTemplate(deps.getStateList());
  }
  const form = root.querySelector("form.sn");
  const result = root.querySelector(".ft-result");
  const set = (key, value) => {
    const el = result.querySelector(`[data-out="${key}"]`);
    if (el) el.textContent = value;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const inputs = {
      rent: readNum(form, "rent"),
      groceries: readNum(form, "groceries"),
      transport: readNum(form, "transport"),
      utilities: readNum(form, "utilities"),
      insurance: readNum(form, "insurance"),
      debt: readNum(form, "debt"),
      savings: readNum(form, "savings"),
      other: readNum(form, "other"),
      state: readStr(form, "state") || "US-CA",
      filing_status: readStr(form, "filing_status") || "single",
      tax_year: readNum(form, "tax_year") || 2026,
      city: readStr(form, "city"),
    };
    const data = salaryNeededToLive(inputs, {
      calculate: deps.calculate,
      getFederal: deps.getFederal,
      getState: deps.getState,
    });

    set("sn-city", data.city ? `in ${data.city}` : "");
    set("sn-gross", fmt(data.gross_annual));
    set("sn-gross-monthly", `${fmt(data.gross_monthly)} gross / month`);
    set("sn-monthly", fmt(data.monthly));
    set("sn-target", fmt(data.target_annual));
    set("sn-net", fmt(data.net_annual));
    set("sn-federal", fmt(data.federal_income_tax));
    set("sn-state-tax", fmt(data.state_income_tax));
    set("sn-fica", fmt(data.fica));
    set("sn-rate", pct(data.effective_rate));

    const capped = result.querySelector('[data-out="sn-capped"]');
    capped.hidden = !data.capped;
    capped.textContent = data.capped
      ? "The budget is higher than this calculator can fund at the maximum modeled salary. Reduce the budget or check the inputs."
      : "";

    result.querySelector('[data-out="sn-trace"]').innerHTML = traceList(data.trace);
    result.hidden = false;
  });
}

// ---------------------------------------------------------------------------
// Rent affordability
// ---------------------------------------------------------------------------

export function rentAffordabilityTemplate(states) {
  return `
  <form class="ft-form ra" novalidate>
    <div class="row">
      ${field("col-12 col-md-4", select("ra-tax-year", "tax_year", "Tax year", taxYearOptions()))}
      ${field("col-12 col-md-4", select("ra-filing", "filing_status", "Filing status", filingOptions()))}
      ${field("col-12 col-md-4", select("ra-state", "state", "State", stateOptions(states)))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", input("ra-salary", "annual_salary", "Gross annual salary", { value: 100000, step: "1000", prepend: "$" }))}
      ${field("col-12 col-md-6", input("ra-rent", "rent", "Proposed rent", { value: 2200, step: "50", prepend: "$", append: "/ mo" }))}
    </div>
    <div class="row">
      ${field("col-12 col-md-6", input("ra-debt", "other_debt", "Other monthly debt", { value: 300, step: "25", prepend: "$", append: "/ mo" }))}
      ${field("col-12 col-md-6", input("ra-savings", "savings_goal", "Monthly savings goal", { value: 500, step: "25", prepend: "$", append: "/ mo" }))}
    </div>
    <button type="submit" class="btn btn-brand btn-lg btn-block mt-3">Check rent affordability</button>
  </form>

  <section class="ft-result mt-4" hidden aria-live="polite">
    <div class="stat-tile mb-4">
      <span class="stat-label">Recommended maximum rent</span>
      <strong class="stat-value" data-out="ra-recommended">&mdash;</strong>
      <span class="stat-note" data-out="ra-verdict">&mdash;</span>
    </div>
    <div class="table-responsive">
      <table class="table table-sm table-striped ft-table">
        <tbody>
          <tr><th>Net monthly take-home</th><td class="text-right" data-out="ra-net"></td></tr>
          <tr><th>30% of net income</th><td class="text-right" data-out="ra-thirty"></td></tr>
          <tr><th>Available after debt and savings</th><td class="text-right" data-out="ra-after"></td></tr>
          <tr><th>Proposed rent</th><td class="text-right" data-out="ra-rent"></td></tr>
          <tr><th>Rent as % of net income</th><td class="text-right" data-out="ra-ratio"></td></tr>
          <tr class="pc-total"><th>Money left after rent, debt and savings</th><td class="text-right" data-out="ra-remaining"></td></tr>
        </tbody>
      </table>
    </div>
    ${disclaimer(
      "The 30% rule is a guideline, not a rule. This estimate uses take-home pay after federal income tax, FICA, and simplified state income tax. It does not include utilities, renter's insurance, local taxes, or one-time moving costs."
    )}
  </section>`;
}

export function mountRentAffordability(root, deps) {
  if (!root.querySelector("form.ra")) {
    root.innerHTML = rentAffordabilityTemplate(deps.getStateList());
  }
  const form = root.querySelector("form.ra");
  const result = root.querySelector(".ft-result");
  const set = (key, value) => {
    const el = result.querySelector(`[data-out="${key}"]`);
    if (el) el.textContent = value;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const inputs = {
      annual_salary: readNum(form, "annual_salary"),
      rent: readNum(form, "rent"),
      other_debt: readNum(form, "other_debt"),
      savings_goal: readNum(form, "savings_goal"),
      state: readStr(form, "state") || "US-CA",
      filing_status: readStr(form, "filing_status") || "single",
      tax_year: readNum(form, "tax_year") || 2026,
    };
    const data = rentAffordability(inputs, {
      calculate: deps.calculate,
      getFederal: deps.getFederal,
      getState: deps.getState,
    });

    set("ra-recommended", fmt(data.recommended_max));
    const verdict = result.querySelector('[data-out="ra-verdict"]');
    verdict.textContent = data.affordable
      ? "Within the recommended range"
      : "Above the recommended range";
    verdict.classList.toggle("ft-good", data.affordable);
    verdict.classList.toggle("ft-bad", !data.affordable);
    set("ra-net", fmt(data.net_monthly));
    set("ra-thirty", fmt(data.thirty_pct));
    set("ra-after", fmt(data.after_obligations));
    set("ra-rent", fmt(data.rent));
    set("ra-ratio", pct(data.rent_to_net));
    set("ra-remaining", fmt(data.remaining));
    result.hidden = false;
  });
}

// ---------------------------------------------------------------------------
// Debt payoff
// ---------------------------------------------------------------------------

function debtRow(i) {
  const defaults = i === 0
    ? { name: "Credit card", balance: 5000, apr: 22, minimum: 100 }
    : i === 1
      ? { name: "Personal loan", balance: 8000, apr: 11, minimum: 180 }
      : { name: "Car loan", balance: 12000, apr: 6, minimum: 250 };
  return `<div class="ft-card ft-debt-row mb-3">
    <div class="row">
      ${field("col-12 col-md-3", text(`dp-${i}-name`, `debt_${i}_name`, "Debt", { value: defaults.name }))}
      ${field("col-12 col-md-3", input(`dp-${i}-balance`, `debt_${i}_balance`, "Balance", { value: defaults.balance, step: "100", prepend: "$" }))}
      ${field("col-12 col-md-3", input(`dp-${i}-apr`, `debt_${i}_apr`, "APR", { value: defaults.apr, step: "0.1", append: "%" }))}
      ${field("col-12 col-md-3", input(`dp-${i}-minimum`, `debt_${i}_minimum`, "Minimum", { value: defaults.minimum, step: "10", prepend: "$", append: "/ mo" }))}
    </div>
  </div>`;
}

export function debtPayoffTemplate() {
  return `
  <form class="ft-form dp" novalidate>
    <h3 class="h6 font-weight-bold text-uppercase section-kicker mb-2">Debts</h3>
    ${debtRow(0)}
    ${debtRow(1)}
    ${debtRow(2)}
    <div class="row">
      ${field("col-12 col-md-6", input("dp-extra", "extra", "Extra payment", { value: 300, step: "25", prepend: "$", append: "/ mo" }))}
    </div>
    <button type="submit" class="btn btn-brand btn-lg btn-block mt-3">Compare payoff strategies</button>
  </form>

  <section class="ft-result mt-4" hidden aria-live="polite">
    <div class="stat-tile mb-4">
      <span class="stat-label">Debt-free with the recommended strategy</span>
      <strong class="stat-value" data-out="dp-free">&mdash;</strong>
      <span class="stat-note" data-out="dp-free-note">&mdash;</span>
    </div>
    <div class="table-responsive">
      <table class="table table-sm table-striped ft-table">
        <thead><tr><th>Strategy</th><th class="text-right">Months</th><th class="text-right">Interest</th><th class="text-right">Total paid</th></tr></thead>
        <tbody>
          <tr><th>Snowball (smallest balance)</th><td class="text-right" data-out="dp-snowball-months"></td><td class="text-right" data-out="dp-snowball-interest"></td><td class="text-right" data-out="dp-snowball-paid"></td></tr>
          <tr><th>Avalanche (highest APR)</th><td class="text-right" data-out="dp-avalanche-months"></td><td class="text-right" data-out="dp-avalanche-interest"></td><td class="text-right" data-out="dp-avalanche-paid"></td></tr>
        </tbody>
      </table>
    </div>
    <p class="small mt-3 mb-2" data-out="dp-compare"></p>
    <h3 class="h6 font-weight-bold text-uppercase section-kicker mb-2">Payoff order</h3>
    <ol class="small" data-out="dp-order"></ol>
    <h3 class="h6 font-weight-bold text-uppercase section-kicker mb-2">Debt detail</h3>
    <div class="table-responsive">
      <table class="table table-sm table-striped ft-table">
        <thead><tr><th>Debt</th><th class="text-right">Start</th><th class="text-right">Paid</th><th class="text-right">Interest</th><th class="text-right">Paid off</th></tr></thead>
        <tbody data-out="dp-debts"></tbody>
      </table>
    </div>
    ${disclaimer(
      "This is a planning estimate. It assumes a fixed APR, no new charges, on-time payments, and that every minimum and extra dollar goes to principal after interest. It does not include late fees, variable rates, or taxes on forgiven debt."
    )}
  </section>`;
}

export function mountDebtPayoff(root) {
  if (!root.querySelector("form.dp")) {
    root.innerHTML = debtPayoffTemplate();
  }
  const form = root.querySelector("form.dp");
  const result = root.querySelector(".ft-result");
  const set = (key, value) => {
    const el = result.querySelector(`[data-out="${key}"]`);
    if (el) el.textContent = value;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const debts = [0, 1, 2]
      .map((i) => ({
        name: readStr(form, `debt_${i}_name`),
        balance: readNum(form, `debt_${i}_balance`),
        apr: readNum(form, `debt_${i}_apr`),
        minimum: readNum(form, `debt_${i}_minimum`),
      }))
      .filter((d) => d.balance > 0);
    const data = debtPayoff({ debts, extra: readNum(form, "extra") });
    const chosen = data.recommended === "avalanche" ? data.avalanche : data.snowball;
    const other = data.recommended === "avalanche" ? data.snowball : data.avalanche;

    set("dp-free", chosen.paid_off ? `${chosen.months} months` : "Not paid off in 50 years");
    set(
      "dp-free-note",
      chosen.paid_off
        ? `${dateFromMonths(chosen.months)} · ${fmt(chosen.total_interest)} interest`
        : "Increase the extra payment or check the minimums."
    );
    set("dp-snowball-months", data.snowball.paid_off ? `${data.snowball.months}` : "50+");
    set("dp-snowball-interest", fmt(data.snowball.total_interest));
    set("dp-snowball-paid", fmt(data.snowball.total_paid));
    set("dp-avalanche-months", data.avalanche.paid_off ? `${data.avalanche.months}` : "50+");
    set("dp-avalanche-interest", fmt(data.avalanche.total_interest));
    set("dp-avalanche-paid", fmt(data.avalanche.total_paid));

    const comparison = result.querySelector('[data-out="dp-compare"]');
    if (!data.recommended) {
      comparison.textContent = "Add at least one debt to compare strategies.";
    } else if (data.interest_saved === 0 && data.months_saved === 0) {
      comparison.textContent =
        "Both strategies produce the same payoff time and interest with these inputs.";
    } else {
      const label = data.recommended === "avalanche" ? "Avalanche" : "Snowball";
      const saved = Math.abs(data.interest_saved);
      comparison.textContent = `${label} is recommended: it saves ${fmt(saved)} in interest${
        data.months_saved ? ` and ${Math.abs(data.months_saved)} month(s)` : ""
      } versus ${other === data.snowball ? "snowball" : "avalanche"}.`;
    }

    result.querySelector('[data-out="dp-order"]').innerHTML = chosen.order
      .map((o) => `<li>${escapeHtml(o.name)} — paid off in month ${o.month} (${fmt(o.interest_paid)} interest)</li>`)
      .join("");
    result.querySelector('[data-out="dp-debts"]').innerHTML = chosen.debts
      .map(
        (d) =>
          `<tr><td>${escapeHtml(d.name)}</td><td class="text-right">${fmt(d.start_balance)}</td><td class="text-right">${fmt(
            d.paid
          )}</td><td class="text-right">${fmt(d.interest_paid)}</td><td class="text-right">${
            d.paid_month ? `Month ${d.paid_month}` : "—"
          }</td></tr>`
      )
      .join("");
    result.hidden = false;
  });
}
