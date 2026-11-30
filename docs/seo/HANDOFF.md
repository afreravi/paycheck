# Handoff — correct stale state-page figures

Approved by the site owner on 26 Nov 2026. Nothing applied yet.

## Why

`paycheck-engine.js` was replaced with Tax Foundation-sourced state data (PR afreravi/paycheck#58).
State tax changed on 27 of the 34 published state pages. Each page's worked example and FAQ
answer still carry the OLD figures, so the page text contradicts the calculator rendered on
the same screen. On a YMYL finance page that is a trust defect.

## Repo

```
https://github.com/afreravi/paycheck.git
branch: main
```

Data of truth: `src/data/states/us-<abbr>-2026.json`. Engine: `src/engine/calculator.js`.
Do NOT edit page HTML in the repo — the live pages are hand-maintained by the owner and
diverge from `dist/wp/state/*`. Edit the live pages through the WordPress REST API.

## WordPress access

- Base: `https://afreetools.com/wp-json/wp/v2/pages`
- Auth: HTTP Basic. Username is the WordPress **login name** of the account that
  owns the application password. Password comes from the secret `wp_app_password`.
- The username is NOT `openhands-audit` unless a user by that login actually exists.
  `openhands-audit` was the *label* given to an application password on the owner's
  own account, and using it as the username produced 401 on every endpoint.
  Ask the owner for the login name, or read it from Users -> All Users.
- Pre-flight before touching any page:
  `curl -u "USER:PASS" https://afreetools.com/wp-json/wp/v2/users/me`
  must return JSON containing `"id"`. A 401 means the credential is wrong — stop,
  do not attempt the edits, do not report success.
- The account needs `edit_pages` (Editor or Administrator).
- Note: the host WAF returns HTML 403 for `/wp-json/wp/v2/users` and
  `/wp-login.php`. Those being blocked is normal here; `/wp-json/wp/v2/pages` works.
- Page slugs: the 34 under `/finance/paycheck-calculator/<slug>`

## Method

1. Fetch each page with `?context=edit` to get `content.raw`.
2. Re-derive the correct figures from `src/data/states/*.json` at the salary used in that
   page's worked example (salary = gross per period × periods).
3. Replace ONLY the four numbers: state tax, net per paycheck, annual net, effective rate.
   No prose, no headings, no metadata, no structure.
4. Numbers appear 2–3 times per page (worked example + FAQ answer; Rank Math builds the FAQ
   schema from the FAQ block, so both fix together). Replace every occurrence on the page.
5. Save via POST to `/wp-json/wp/v2/pages/<id>` with the full `content`.
6. Re-fetch the public page and confirm no old value remains.

## Approved values

| State | Salary | State tax/paycheck | Net/paycheck | Annual net | Effective rate |
|---|---|---|---|---|---|
| Alabama | 55,000 | 61.35 → 98.46 | 1,722.21 → 1,685.10 | 44,777.50 → 43,812.60 | 18.6% → 20.3% |
| Arizona | 70,000 | 53.27 → 59.28 | 2,180.38 → 2,174.38 | 56,690.00 → 56,533.88 | 19% → 19.2% |
| Arkansas | 60,000 | 59.94 → 82.93 | 1,878.14 → 1,855.14 | 48,831.53 → 48,233.64 | 18.6% → 19.6% |
| California | 75,000 | 155.53 → 113.11 | 2,213.41 → 2,255.83 | 57,548.61 → 58,651.58 | 23.3% → 21.8% |
| Colorado | 68,000 | 90.37 → 87.83 | 2,089.17 → 2,091.71 | 54,318.40 → 54,384.46 | 20.1% → 20% |
| Connecticut | 68,000 | 77.23 → 83.27 | 2,102.30 → 2,096.27 | 54,659.90 → 54,503.02 | 19.6% → 19.9% |
| Idaho | 60,000 | 94.27 → 79.68 | 1,843.81 → 1,858.40 | 47,939.01 → 48,318.40 | 20.1% → 19.5% |
| Illinois | 65,000 | 118.75 → 118.18 | 1,973.84 → 1,974.41 | 51,319.94 → 51,334.66 | 21.1% → 21% |
| Indiana | 60,000 | 69.35 → 66.94 | 1,868.73 → 1,871.13 | 48,587.00 → 48,649.38 | 19% → 18.9% |
| Iowa | 60,000 | 84.46 → 64.16 | 1,853.61 → 1,873.92 | 48,193.98 → 48,721.92 | 19.7% → 18.8% |
| Kentucky | 52,000 | 75.14 → 65.48 | 1,615.71 → 1,625.37 | 42,008.40 → 42,259.62 | 19.2% → 18.7% |
| Louisiana | 60,000 | 48.80 → 54.38 | 1,889.28 → 1,883.70 | 49,121.25 → 48,976.20 | 18.1% → 18.4% |
| Maryland | 72,000 | 92.91 → 123.40 | 2,194.86 → 2,164.37 | 57,066.25 → 56,273.62 | 20.7% → 21.8% |
| Massachusetts | 80,000 | 192.00 → 145.38 | 2,312.23 → 2,358.85 | 60,118.00 → 61,330.10 | 24.9% → 23.3% |
| Michigan | 60,000 | 88.92 → 88.43 | 1,849.15 → 1,849.64 | 48,078.00 → 48,090.64 | 19.9% → 19.9% |
| Minnesota | 76,000 | 166.57 → 140.18 | 2,229.43 → 2,255.82 | 57,965.20 → 58,651.32 | 23.7% → 22.8% |
| Mississippi | 52,000 | 79.13 → 61.08 | 1,611.72 → 1,629.77 | 41,904.60 → 42,374.02 | 19.4% → 18.5% |
| Missouri | 65,000 | 57.15 → 81.45 | 2,035.45 → 2,011.15 | 52,921.60 → 52,289.90 | 18.6% → 19.6% |
| Nebraska | 60,000 | 69.29 → 77.94 | 1,868.79 → 1,860.14 | 48,588.58 → 48,363.64 | 19% → 19.4% |
| New Jersey | 60,000 | 110.88 → 68.01 | 1,827.19 → 1,870.07 | 47,507.00 → 48,621.82 | 20.8% → 19% |
| New Mexico | 65,000 | 59.03 → 72.67 | 2,033.57 → 2,019.93 | 52,872.70 → 52,518.18 | 18.7% → 19.2% |
| New York | 85,000 | 200.73 → 153.58 | 2,438.79 → 2,485.94 | 63,408.50 → 64,634.44 | 25.4% → 24% |
| Ohio | 60,000 | 69.95 → 33.37 | 1,868.13 → 1,904.71 | 48,571.25 → 49,522.46 | 19.1% → 17.5% |
| Oklahoma | 52,000 | 30.91 → 70.75 | 1,659.93 → 1,620.10 | 43,158.25 → 42,122.60 | 17% → 19% |
| Oregon | 70,000 | 174.62 → 213.51 | 2,059.03 → 2,020.14 | 53,534.82 → 52,523.64 | 23.5% → 25% |
| South Carolina | 60,000 | 36.25 → 93.96 | 1,901.83 → 1,844.12 | 49,447.60 → 47,947.12 | 17.6% → 20.1% |
| Wisconsin | 70,000 | 110.76 → 91.02 | 2,122.89 → 2,142.63 | 55,195.12 → 55,708.38 | 21.1% → 20.4% |

Machine-readable copy: `.openhands/handoff/state-page-figures.json` (fields: state, salary,
per, old[state,net,annual,eff], new[...]).

## Rules

- If a live page no longer matches the `old` values above, STOP on that page and report it —
  the owner may have edited it. Do not force the replacement.
- Michigan, Illinois, Indiana and Colorado move by under $3. Confirm with the owner whether
  to include them before touching those four.
- The engine version is now `filemtime`-based, so the calculator is already current. No cache
  plugin is installed; no purge needed.

## Verify afterwards

For each page: the calculator (client-side) and the worked example must agree. Spot-check
South Carolina (36.25 → 93.96, the largest relative change) and Ohio (69.95 → 33.37).
