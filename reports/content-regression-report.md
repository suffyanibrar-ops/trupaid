# Content regression report

Generated 2026-12-21T17:52:42.518Z
Baseline: previous snapshot present

## Findings

No regressions detected against the stored baseline.

## Policy

- A page losing more than 20% of its words raises a **high** finding.
- Title/description changes and removed sections raise **review** findings so intentional edits are visible.
- Approve intentional changes by adding the URL to `baselineApprovedLosses` in
  `content-exceptions.json`, then refresh the baseline (below).

Baseline refresh: `npm run content:audit -- --update-baseline`
