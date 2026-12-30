# Ai-Lun (Ellen) Lin · Finance & Business Analytics

[Portfolio](https://ailunlin.github.io/) · [LinkedIn](https://www.linkedin.com/in/ailunlin/) · [GitHub](https://github.com/ailunlin)

- [Retail finance operations](https://ailunlin.github.io/#experience) — How I used Excel to reduce daily reconciliation time from 120 to 90 minutes across roughly 70 retail counters.
- [Option Lab](https://ailunlin.github.io/option-lab/) — Compare the cost of three ways to pay a €100,000 supplier invoice under different exchange rates, then explore options pricing and sensitivity analysis.
- [Corporate governance and cash holdings](https://ailunlin.github.io/#work) — Data preparation in Stata, model results and sensitivity checks for my MSc Finance dissertation.

## Site

GitHub Pages serves the static `index.html` from the repository root. Open it directly in a browser to preview the site. There is no build step or package installation.

## Option Lab

In the opening case, a fictional Taipei boutique has NT$3.6 million to pay a supplier in Milan. Test when buying euros at spot takes the order over budget and how a forward or a call changes the outcome. Three more cases cover earnings, portfolio protection and airline fuel costs.

The [pricing lab](https://ailunlin.github.io/option-lab/#pricing) uses a separate equity model. Explore how volatility and time change a valuation in [Greeks](https://ailunlin.github.io/option-lab/#greeks), compare positions in [Strategy Studio](https://ailunlin.github.io/option-lab/#strategy) or download a [one-page report](https://ailunlin.github.io/option-lab/#research).

The interactive page in `option-lab/` uses plain HTML, CSS, JavaScript and SVG. No Python server, third-party script, account or key is needed.

- `model.js` handles Black–Scholes valuation, Monte Carlo prices and sample paths. It reproduces the NumPy PCG64 normal stream for seed 42.
- `lab.js` reads inputs, updates charts and exports the numeric results as CSV. The worker keeps simulation off the UI thread where supported.
- `cases.js` and `finance.js` cover the decision scenarios, expiry profit and loss, and analytical sensitivities.
- `edition.js` handles playback and comparisons. Historical policy rates are labelled separately from illustrative stock prices and volatility. `report.js` generates the PDF locally.
- The [original Python and Streamlit dashboard](https://github.com/ailunlin/option-lab) retains the performance test and optional private commentary.

Open `option-lab/index.html` locally for a preview. When served over HTTP, the page runs its simulations in a dedicated worker.

Only public case summaries belong here. Private CVs, employer records and licensed research data are excluded.
