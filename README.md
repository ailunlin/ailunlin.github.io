# Ai-Lun (Ellen) Lin · Finance & Business Analytics

[Portfolio](https://ailunlin.github.io/) · [LinkedIn](https://www.linkedin.com/in/ailunlin/) · [GitHub](https://github.com/ailunlin)

- [Retail finance operations](https://ailunlin.github.io/#experience) — How I used Excel to reduce daily reconciliation time from 120 to 90 minutes across roughly 70 retail counters.
- [Option Lab](https://ailunlin.github.io/option-lab/) — Compare European calls and puts in the browser using the same assumptions as the [original Python project](https://github.com/ailunlin/option-lab).
- [Corporate governance and cash holdings](https://ailunlin.github.io/#work) — Data preparation in Stata, model results and sensitivity checks for my MSc Finance dissertation.

## Site

GitHub Pages serves the static `index.html` from the repository root. Open it directly in a browser to preview the site. There is no build step or package installation.

## Option Lab

The interactive page in `option-lab/` uses plain HTML, CSS, JavaScript and SVG. No Python server, third-party script, account or key is needed. The default prices and the worked example are also present in the HTML.

- `model.js` handles Black–Scholes valuation, Monte Carlo prices and sample paths. It reproduces the NumPy PCG64 normal stream for seed 42.
- `lab.js` reads inputs, updates charts and exports the numeric results as CSV. The worker keeps simulation off the UI thread where supported.
- The original Streamlit dashboard retains the performance test and optional private AI commentary.

Open `option-lab/index.html` locally for a preview. When served over HTTP, the page runs its simulations in a dedicated worker.

Only public case summaries belong here. Private CVs, employer records and licensed research data are excluded.
