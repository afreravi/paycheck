#!/usr/bin/env node
/**
 * Builds standalone HTML for the finance decision tools.
 *
 * No WordPress pages are created here. The output is a self-contained HTML file
 * per tool, so the code can be reviewed and deployed separately.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { calculate } from "../src/engine/calculator.js";
import { getFederal, getState, getStateList } from "../src/engine/data.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const DIST = join(ROOT, "dist", "tools");
mkdirSync(DIST, { recursive: true });

const read = (p) => readFileSync(join(ROOT, p), "utf8");

function stripModuleSyntax(src, label) {
  return src
    .replace(
      /^\s*import\s+(?:[^;'"]+?\s+from\s+)?["']([^"']+)["'];?\s*$/gm,
      (_m, spec) => {
        if (spec.startsWith(".") || spec.startsWith("/")) {
          throw new Error(
            `${label}: unresolved local import "${spec}". ` +
              `The finance-tools bundler inlines only self-contained files.`
          );
        }
        return "";
      }
    )
    .replace(/^\s*export\s+/gm, "")
    .trim();
}

const federal = {};
for (const y of [2025, 2026]) federal[y] = JSON.parse(read(`src/data/federal/us-fed-${y}.json`));

const states = {};
const stateDir = join(ROOT, "src", "data", "states");
for (const f of readdirSync(stateDir)) {
  if (!f.endsWith(".json") || f === "index.json") continue;
  const rec = JSON.parse(readFileSync(join(stateDir, f), "utf8"));
  states[`${rec.jurisdiction}-${rec.tax_year}`] = rec;
}
const stateIndex = JSON.parse(read("src/data/states/index.json"));

const DATA_BLOCK = `
const FEDERAL = ${JSON.stringify(federal)};
const STATES = ${JSON.stringify(states)};
const STATE_INDEX = ${JSON.stringify(stateIndex)};
const getFederal = (y) => FEDERAL[y];
const getState = (code, y) => STATES[\`\${code}-\${y}\`];
const getStateList = () => STATE_INDEX.states;
`;

const engineSrc = stripModuleSyntax(read("src/engine/calculator.js"), "calculator.js");
const toolFiles = [
  "job-offer-comparison.js",
  "salary-needed-to-live.js",
  "rent-affordability.js",
  "debt-payoff.js",
  "finance-tools-ui.js",
];
const toolsSrc = toolFiles
  .map((f) => stripModuleSyntax(read(`src/tools/${f}`), f))
  .join("\n\n");

const shim = read("src/ui/bootstrap-shim.css");
const css = read("src/ui/calculator.css") + "\n" + read("src/tools/finance-tools.css");

const TOOLS = [
  {
    id: "job-offer-comparison",
    mount: "mountJobOffer",
    title: "Job Offer Comparison Calculator — Take-Home, Benefits and Cost of Living",
    description:
      "Compare two job offers by take-home pay, 401(k) match, health premium, commute and cost of living. Free and browser-only.",
  },
  {
    id: "salary-needed-to-live",
    mount: "mountSalaryNeeded",
    title: "Salary Needed to Live Calculator — Reverse Take-Home Pay",
    description:
      "Enter your monthly budget and state to find the gross salary you need after federal, FICA and state income tax. Free and browser-only.",
  },
  {
    id: "rent-affordability",
    mount: "mountRentAffordability",
    title: "Rent Affordability Calculator — Based on Take-Home Pay",
    description:
      "Find a recommended maximum rent from your net income, debt and savings goal. Uses take-home pay, not gross salary.",
  },
  {
    id: "debt-payoff",
    mount: "mountDebtPayoff",
    title: "Debt Payoff Calculator — Snowball vs Avalanche",
    description:
      "Compare snowball and avalanche debt payoff strategies with minimum payments, extra payments, payoff dates and total interest.",
  },
];

export function buildFinanceTools() {
  for (const t of TOOLS) {
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${t.title}</title>
<meta name="description" content="${t.description}" />
<style>
${shim}
${css}
</style>
</head>
<body>
<div class="container" style="max-width: 1080px; margin: 0 auto; padding: 24px 15px;">
<main id="${t.id}" class="pc-app ft-app" aria-label="${t.title}"></main>
</div>
<script type="module">
${DATA_BLOCK}
${engineSrc}
${toolsSrc}
${t.mount}(document.getElementById("${t.id}"), { calculate, getFederal, getState, getStateList });
</script>
</body>
</html>
`;
    writeFileSync(join(DIST, `${t.id}.html`), html);
  }
  return TOOLS;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const built = buildFinanceTools();
  for (const t of built) console.log(`  dist/tools/${t.id}.html`);
}
