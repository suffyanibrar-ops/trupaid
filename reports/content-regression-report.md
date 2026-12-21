# Content regression report

Generated 2026-12-21T16:21:34.170Z
Baseline: previous snapshot present

## Findings

- **description-changed** — `/services/patient-helpdesk`: Meta description changed

## Policy

- A page losing more than 20% of its words raises a **high** finding.
- Title/description changes and removed sections raise **review** findings so intentional edits are visible.
- Approve intentional changes by adding the URL to `baselineApprovedLosses` in
  `content-exceptions.json`, then refresh the baseline (below).

Baseline refresh: `npm run content:audit -- --update-baseline`
