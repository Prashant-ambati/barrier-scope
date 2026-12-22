# Barrier Scope

How much risk does a shared failure hide when a tank’s automatic trip and operator alarm rely on the same utility?

**[Open live demo](https://prashant-ambati.github.io/barrier-scope/)** · [Model](model.mjs) · [Tests](model.test.mjs) · [Reference CSV](reference.csv)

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
