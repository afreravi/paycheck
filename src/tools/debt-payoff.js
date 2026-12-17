/**
 * Debt payoff simulator.
 *
 * Runs the snowball (smallest balance first) and avalanche (highest APR first)
 * strategies month by month. Minimum payments are made on every debt; the extra
 * payment, plus minimums freed by paid-off debts, goes to the target debt.
 */

const round2DP = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const EPS = 0.005;
const MAX_MONTHS = 600;

function normalizeDebts(debts) {
  return (debts ?? [])
    .map((d, i) => ({
      id: d.id ?? i,
      name: String(d.name || `Debt ${i + 1}`).trim() || `Debt ${i + 1}`,
      balance: Math.max(0, Number(d.balance) || 0),
      apr: Math.max(0, Number(d.apr) || 0),
      minimum: Math.max(0, Number(d.minimum) || 0),
    }))
    .filter((d) => d.balance > EPS)
    .map((d) => ({
      ...d,
      start_balance: d.balance,
      paid_month: null,
      interest_paid: 0,
      paid: 0,
    }));
}

function emptyResult() {
  return {
    months: 0,
    total_interest: 0,
    total_paid: 0,
    paid_off: true,
    remaining: 0,
    order: [],
    debts: [],
    monthly: [],
  };
}

function simulate(debts, extra, strategy) {
  const active = debts.map((d) => ({ ...d }));
  let months = 0;
  let total_interest = 0;
  let total_paid = 0;
  const order = [];
  const monthly = [];

  while (active.some((d) => d.balance > EPS) && months < MAX_MONTHS) {
    months += 1;
    let month_interest = 0;
    let month_paid = 0;

    for (const d of active) {
      if (d.balance <= EPS) continue;
      const interest = d.balance * (d.apr / 100) / 12;
      d.balance += interest;
      d.interest_paid += interest;
      total_interest += interest;
      month_interest += interest;

      const pay = Math.min(d.minimum, d.balance);
      d.balance -= pay;
      d.paid += pay;
      total_paid += pay;
      month_paid += pay;

      if (d.balance <= EPS) {
        d.balance = 0;
        d.paid_month = months;
        order.push({ name: d.name, month: months, start_balance: d.start_balance, interest_paid: round2DP(d.interest_paid) });
      }
    }

    const freed = active
      .filter((d) => d.balance <= EPS)
      .reduce((sum, d) => sum + d.minimum, 0);
    let available = Math.max(0, extra) + freed;
    let guard = 0;

    while (available > EPS && active.some((d) => d.balance > EPS) && guard < 1000) {
      guard += 1;
      const candidates = active.filter((d) => d.balance > EPS);
      let target = candidates[0];
      for (const d of candidates) {
        if (strategy === "avalanche") {
          if (d.apr > target.apr || (d.apr === target.apr && d.balance > target.balance)) target = d;
        } else if (d.balance < target.balance || (d.balance === target.balance && d.apr > target.apr)) {
          target = d;
        }
      }
      const pay = Math.min(available, target.balance);
      target.balance -= pay;
      target.paid += pay;
      total_paid += pay;
      month_paid += pay;
      available -= pay;

      if (target.balance <= EPS) {
        target.balance = 0;
        target.paid_month = months;
        order.push({ name: target.name, month: months, start_balance: target.start_balance, interest_paid: round2DP(target.interest_paid) });
      }
    }

    monthly.push({
      month: months,
      interest: round2DP(month_interest),
      paid: round2DP(month_paid),
      remaining: round2DP(active.reduce((sum, d) => sum + d.balance, 0)),
    });
  }

  return {
    months,
    total_interest: round2DP(total_interest),
    total_paid: round2DP(total_paid),
    paid_off: active.every((d) => d.balance <= EPS),
    remaining: round2DP(active.reduce((sum, d) => sum + d.balance, 0)),
    order,
    debts: active.map((d) => ({
      name: d.name,
      start_balance: round2DP(d.start_balance),
      balance: round2DP(d.balance),
      apr: d.apr,
      minimum: d.minimum,
      paid: round2DP(d.paid),
      interest_paid: round2DP(d.interest_paid),
      paid_month: d.paid_month,
    })),
    monthly,
  };
}

/**
 * @param {object} inputs { debts: [{name,balance,apr,minimum}], extra }
 * @returns {object} { snowball, avalanche, interest_saved, months_saved, recommended, total_principal }
 */
export function debtPayoff(inputs = {}) {
  const debts = normalizeDebts(inputs.debts);
  const extra = Math.max(0, Number(inputs.extra) || 0);

  if (!debts.length) {
    return {
      snowball: emptyResult(),
      avalanche: emptyResult(),
      interest_saved: 0,
      months_saved: 0,
      recommended: null,
      total_principal: 0,
      extra,
    };
  }

  const snowball = simulate(debts, extra, "snowball");
  const avalanche = simulate(debts, extra, "avalanche");
  const interest_saved = round2DP(snowball.total_interest - avalanche.total_interest);
  const months_saved = snowball.months - avalanche.months;

  let recommended = "snowball";
  if (interest_saved > 0 || (interest_saved === 0 && months_saved > 0)) recommended = "avalanche";

  return {
    snowball,
    avalanche,
    interest_saved,
    months_saved,
    recommended,
    total_principal: round2DP(debts.reduce((sum, d) => sum + d.start_balance, 0)),
    extra,
  };
}
