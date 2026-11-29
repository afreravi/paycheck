# Prose fixes — 7 state pages (approved 26 Nov 2026)

The state data moved from a three-band approximation to transcribed statutory
schedules. Seven pages *describe* the old approximation in prose, so their text now
makes claims that are no longer true. Numbers alone cannot fix these: the sentences
explain a model that no longer exists.

Rule: replace the whole quoted sentence, not just the digits. Match on a distinctive
substring — WordPress stores curly apostrophes and may entity-encode them.

Verify each replacement against the live page before writing; the owner edits these
pages by hand.

---

## Oklahoma — /finance/paycheck-calculator/oklahoma

Data confirmed against the Tax Foundation table: 0% to $3,750, then 2.5% / 3.5% / 4.5%.

BEFORE (intro paragraph)
"This rate model is a simplified three-band approximation, and will underestimate the small amount of tax that the actual 2026 schedule would collect in the lower bands. It collects $803.66 in Oklahoma income tax on a $52,000 annual salary – roughly $30.91 per biweekly paycheck – from that salary, very near the amount that is shown on the withholding tables provided by the current Tax Commission. Use the state line as a conservative estimate, and look at the official tables for an exact amount."

AFTER
"This model applies Oklahoma's 2026 schedule directly: 0% on the first $3,750 of taxable income, then 2.5%, 3.5% and a 4.5% top rate. It collects $1,839.50 in Oklahoma income tax on a $52,000 annual salary — roughly $70.75 per biweekly paycheck — close to the amount shown on the withholding tables provided by the current Tax Commission. Use the state line as an estimate and check the official tables for an exact amount."

BEFORE (breakdown paragraph)
"On a $52,000 salary the model charges $803.66 for the year, or $30.91 per biweekly paycheck."

AFTER
"On a $52,000 salary the model charges $1,839.50 for the year, or $70.75 per biweekly paycheck."

WHY: the old $803.66 was less than half the correct figure. The claim that it was
"very near" the withholding tables was false when written and is true now.

---

## Connecticut — /finance/paycheck-calculator/connecticut

Data confirmed: seven bands, 2% to 6.99%. Worked example: state 83.27, net 2,096.27,
annual 54,503.02, effective 19.9%.

BEFORE
"This calculator’s rate model is a simplified three-band approximation of the Connecticut rate schedule, and will understate the Connecticut line for a filer whose income is triggering the Table C add-back or Table D recapture. It takes $77.23 per biweekly paycheck of the income tax in Connecticut, or roughly $2,008 per year, from a $68,000 salary, and it does not withhold the 0.5% CT Paid Leave contribution. For the state line use the conservative estimate and use the official DRS withholding tables for the exact number."

AFTER
"This calculator applies Connecticut's seven published bands, from 2% to 6.99%, but does not model the Table C add-back or the Table D recapture, so it can understate the state line for a filer whose income triggers either. It takes $83.27 per biweekly paycheck of income tax in Connecticut, or roughly $2,165 per year, from a $68,000 salary, and it does not withhold the CT Paid Leave contribution. For the state line, use the official DRS withholding tables for the exact number."

BEFORE
"The model’s salary is $68,000, which comes out to $77.23 per paycheck (twice a week), or approximately $2,008 annually."

AFTER
"The model’s salary is $68,000, which comes out to $83.27 per paycheck (twice a week), or approximately $2,165 annually."

FLAG (not part of this fix): another CT paragraph describes "A 2% employer contribution"
for CT Paid Leave. The employee rate is 0.5%, which the page states correctly elsewhere.
The two paragraphs contradict each other; worth correcting separately.

---

## Kentucky — /finance/paycheck-calculator/kentucky

Data: flat 3.5%, $3,360 deduction. Worked example: state 65.48, net 1,625.37,
annual 42,259.62, effective 18.7%.

BEFORE (whole passage — it describes the retired 4.0% model)
"The rate used by this calculator is also slightly higher that the current law. The state figure here is approximately a half a percentage point higher than a payroll system withholding at 2026 rate, the 4.0% bands included in 2026 data from the repo still apply to the 2025 data. With a $52,000 salary, the model calculates to $75.14 of Kentucky tax for each biweekly paycheck, but with a $3,360 published deduction at 3.5% the same salary would be around $65. Use the state line as a low estimate and use the Department of Revenue withholding tables to determine the exact amount if necessary."

AFTER
"With a $52,000 salary, the model charges $1,702.40 in Kentucky tax for the year, or $65.48 per biweekly paycheck, after the $3,360 standard deduction at the 3.5% rate. Use the state line as an estimate and the Department of Revenue withholding tables for the exact amount if necessary."

WHY: the old caveat said the model overstated by about $10 a paycheck and that the
correct figure was "around $65". The model now produces $65.48. Keeping the caveat
would be self-contradictory.

---

## Michigan — /finance/paycheck-calculator/michigan

Data: flat 4.25%, $5,900 exemption. Worked example: state 88.43, net 1,849.64,
annual 48,090.64.

BEFORE
"in addition to the Michigan standard deduction for 2026 ($5,600 for a single filer)."

AFTER
"in addition to the Michigan personal exemption for 2026 ($5,900 for a single filer)."

BEFORE
"The exemption is $5,900 per person for 2026 and is claimed on the Form MI-W4 with your employer. This calculator uses a simplified version of state data, with a figure of $5,600 – use this as a guide for state data."

AFTER
"The exemption is $5,900 per person for 2026 and is claimed on the Form MI-W4 with your employer. This calculator uses that same $5,900 figure."

WHY: the page said the real exemption is $5,900 but the calculator uses $5,600. The
calculator now uses $5,900, so the caveat is obsolete and the first sentence was wrong.

---

## Ohio — /finance/paycheck-calculator/ohio

Data: 0% to $26,050, then flat 2.75%; $2,400 exemption folded in. Worked example:
state 33.37, net 1,904.71, annual 49,522.46, effective 17.5%.

BEFORE
"The calculator on this page uses the simplified three band method from this site’s shared state database which is as follows: 2.75% up to $15,000; 3.125% to $100,000; and 3.5% above that, with no threshold, and no exemption."

AFTER
"The calculator on this page applies Ohio's 2026 schedule: 0% on the first $26,050 of taxable income, then a flat 2.75% above it, with a $2,400 personal exemption subtracted first."

BEFORE
"This model doesn’t reflect Ohio’s $26,050 zero-tax bracket and can overestimate the state line for lower and middle income levels."

AFTER
"Ohio phases that exemption out above roughly $40,000 of income; because it is applied here at full value, the state line reads slightly low for higher earners. Municipal income taxes are not included."

WHY: the model now reflects the zero bracket it was said to miss, and the old
2.75/3.125/3.5 bands no longer exist in the data.

---

## Oregon — /finance/paycheck-calculator/oregon

Data: four statutory bands (4.75 / 6.75 / 8.75 / 9.9), SD $2,910 single, $5,820 joint.
Worked example: state 213.51, net 2,020.14, annual 52,523.64, effective 25.0%.

BEFORE
"The calculator subtracts a standard deduction amount of $2,745, $5,490, and $4,118 for a single filer, a married couple filing together, and a head of household, respectively, before the brackets apply."

AFTER
"The calculator subtracts a standard deduction of $2,910 for a single filer and $5,820 for a married couple filing together, before the brackets apply. Head-of-household filers are modelled on the single schedule, which is lower than Oregon's head-of-household deduction, so their state line reads high."

BEFORE
"The underlying data table in this page includes a simplified schedule of the same three bands which combines Oregon’s middle 6.75% with 8.75% into one band. The data set is a carefully crafted approximation; at $70,000 it yields approximately $4540, while a complete statutory schedule would yield approximately $5570."

AFTER
"The data table on this page applies Oregon's four statutory rates — 4.75%, 6.75%, 8.75% and 9.9% — above the standard deduction. At $70,000 it yields $5,551, in line with the Department of Revenue schedule."

BEFORE
"The percentages shown in this calculator are derived from the three-banded approximation of 4.75%, 7.325%, and 9.9% from the data set, and may be slightly different than a payroll system which uses the Department of Revenue table."

AFTER
"The percentages shown come from Oregon's four statutory bands and may differ slightly from a payroll system using the Department of Revenue withholding table."

BEFORE
"The same salary would cost about $4,540 a year Oregon filer, $0 a year in Washington and about $3,160 a year in Idaho in state income tax."

AFTER
"The same salary would cost about $5,551 a year for an Oregon filer, $0 a year in Washington and about $2,857 a year in Idaho in state income tax."

BEFORE (FAQ)
"The state figure is based on this calculator’s simplified three-band dataset, and excludes the Paid Leave and the withholding of transit."

AFTER
"The state figure applies Oregon's statutory brackets and excludes Paid Leave and the transit withholding."

BEFORE
"Oregon adjusts for inflation, and the amount shown in the column for a given year may vary a bit from the amount used in this simplified dataset."

AFTER
"Oregon adjusts for inflation, and the amount shown in the column for a given year may vary a bit from the amount used here."

---

## Wisconsin — /finance/paycheck-calculator/wisconsin

Data CONFIRMED against revenue.wi.gov (2026 single): 3.50% to $15,110, 4.40% to
$51,950, 5.30% to $332,720, 7.65% above. Worked example: state 91.02, net 2,142.63,
annual 55,708.38, effective 20.4%.

BEFORE
"The calculator on this page uses a simplified three-band version of that schedule: 3.5%, 5.575%, and 7.65%, with the middle band representing the mid-range of the two middle statutory bands."

AFTER
"The calculator on this page applies Wisconsin's four statutory rates — 3.50%, 4.40%, 5.30% and 7.65% — with 2026 single thresholds of $15,110, $51,950 and $332,720."

BEFORE
"It deducts a $12,760 single standard deduction from the 2026 data, which is near the maximum available to a single filer, but doesn’t take into account the sliding scale explained below."

AFTER
"It deducts a flat $13,960 standard deduction, which is near the maximum available to a single filer, but doesn’t take into account the sliding scale explained below."

BEFORE
"The state line data here is simplified, with a flat $12,760, meaning a high earner might want to consult the state line as a proxy."

AFTER
"The state line here uses a flat $13,960 deduction, so a high earner should treat it as a proxy."

BEFORE (two places)
"which peak at 7.65% income tax rate for a single filer earning over $323,290"
"with the top 7.65% rate applying to taxable income above $323,290"

AFTER
"$332,720" in place of "$323,290" in both.

NOTE: the page also carries a sentence beginning "The published 2025 schedule for a
single filer runs 3.50% on the first $14,680..." — that is labelled 2025 and is correct
as history. Leave it, or delete it; do not renumber it to 2026.

---

## Numbers on these same seven pages

| Page | state/paycheck | net/paycheck | annual (net x 26) | effective |
|---|---|---|---|---|
| Connecticut | 77.23 → 83.27 | 2,102.30 → 2,096.27 | 54,659.90 → 54,503.02 | 19.6% → 19.9% |
| Kentucky | 75.14 → 65.48 | 1,615.71 → 1,625.37 | 42,008.40 → 42,259.62 | 19.2% → 18.7% |
| Michigan | 88.92 → 88.43 | 1,849.15 → 1,849.64 | 48,078.00 → 48,090.64 | 19.9% → 19.9% |
| Ohio | 69.95 → 33.37 | 1,868.13 → 1,904.71 | 48,571.25 → 49,522.46 | 19.1% → 17.5% |
| Oklahoma | 30.91 → 70.75 | 1,659.93 → 1,620.10 | 43,158.25 → 42,122.60 | 17.0% → 19.0% |
| Oregon | 174.62 → 213.51 | 2,059.03 → 2,020.14 | 53,534.82 → 52,523.64 | 23.5% → 25.0% |
| Wisconsin | 110.76 → 91.02 | 2,122.89 → 2,142.63 | 55,195.12 → 55,708.38 | 21.1% → 20.4% |

Annual = net per paycheck x 26, so a reader multiplying back gets the same number.
