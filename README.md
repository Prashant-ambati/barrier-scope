# Barrier Scope

How much risk does a shared failure hide when a tank’s automatic trip and operator alarm rely on the same utility?

[Showcase](https://prashant-ambati.github.io/Prashant-ambati/showcases/barrier-scope/) · **[Open live app](https://prashant-ambati.github.io/barrier-scope/)** · [Model](model.mjs) · [Tests](model.test.mjs) · [Reference CSV](reference.csv)

**[Try the decision analysis](https://prashant-ambati.github.io/barrier-scope/#research)** · [C++ reference](kernel.hpp) · [Benchmark](bench.csv)

## Which safeguards fit a limited budget?

At eight credits the model selects the response and containment upgrades. Under the default assumptions, the expected release count falls from **8.625 to 3.156 per 1,000 years**. This combination minimizes loss in all three scenarios at this budget. Try eleven credits to see a trade-off. The selected combination then has a worst-case regret of 1.460 releases per 1,000 years.

### Decision rule

Enumerate all subsets of five interventions. In bit order from least significant, utility, sensor, actuator, response and containment cost 5, 2, 3, 2 and 6 hypothetical credits. First stress one input at a time (cap it at 100%), then halve each selected probability. No credit is assigned to partial interventions.

For each scenario, subtract the minimum feasible frequency from each feasible frequency. Minimize the largest of these three differences. Break ties by lower cost then lower bit mask. These are sensitivity scenarios, not calibrated uncertainty bounds. This is not a safety approval or a substitute for validated protection-layer analysis.

The JS evaluator enumerates all primitive fault states. C++ independently conditions on the shared outage. The comparison spans all 19 budgets and 320 feasible budget–bundle rows at the original fault settings.

![Decision analysis at the default settings](analysis.png)

## Validation

Run `make test` with a C++20 compiler, Make and Node 20+. The parity check compares 2,560 numeric output cells against a separate native implementation at absolute tolerance 1e−9. This checks numerical consistency, not field validity. Run `make bench` for the native sweep.

On an Apple M2 with Apple Clang 17 and -O3, the median was 18.99 microseconds for a complete 320-row sweep. The benchmark reads the inputs once and discards one warm-up batch. It times eleven batches of 100 sweeps, including result allocation and a checksum. Each batch is divided by 100. Input parsing, network access and browser rendering are excluded. Times are machine-specific.

![Interactive dashboard](preview.png)

Independent educational project aligned with [SE61201 · Process Safety Engineering](https://erp.iitkgp.ac.in/ERPWebServices/curricula/CurriculaSubjectsList.jsp?curr_type=NEW&splCode=SE&stuType=PG) at IIT Kharagpur. No institutional endorsement.

The automatic trip fails if the shared utility, sensor or actuator fails. The operator channel fails if the utility fails or the response is missed. A release also requires failed containment. The minimal cut sets are {shared, containment}, {sensor, missed, containment} and {actuator, missed, containment}. They overlap. Adding their probabilities would double count events.

## Independent check

With demand rate λ and failure probabilities c, s, v, h and m in slider order, the annual release frequency is

`λ × m × [c + (1 − c) × (s + v − sv) × h]`

The program instead enumerates 32 states, assigning each demand to exactly one outcome. Tests compare the two calculations across a grid. The naive baseline multiplies the marginal trip and alarm failure probabilities. Annual probability is 1 − exp(−frequency).

At the defaults the exact frequency is 0.00862528 per year versus 0.0054775552 under naive independence. Halving containment failure reduces frequency most in this particular scenario. These sensitivity comparisons ignore cost and feasibility. The shared fraction counts all release paths with that outage, including coincident faults.

Export one row per state with input percentages, binary fault flags, outcome and annual contribution. Share the URL after changing a slider.

## Reproduce

Run with Node 20+ and Python 3. No npm dependencies or API keys.

```sh
node --test
node report.mjs > reproduced.csv
diff -u reference.csv reproduced.csv
python3 -m http.server 8000
```

Open http://localhost:8000. The browser and command line use the same analysis module. Floating-point results can vary in the last digits.

## Browser workspace

Use the run library to save up to 12 reports in this browser and compare them side by side. Export a current run as CSV or JSON, or import a JSON report from this app. Reports include entered text and results. Review them before sharing. Uploaded image pixels are excluded.
