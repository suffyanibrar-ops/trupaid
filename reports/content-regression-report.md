# Content regression report

Generated 2026-12-23T19:13:21.780Z
Baseline: previous snapshot present

## Findings

- **description-changed** — `/services/patient-helpdesk`: Meta description changed
- **section-removed** — `/guides#days-in-a-r-explained`: Sections removed: the three fastest levers
- **description-changed** — `/guides#credentialing-basics`: Meta description changed
- **description-changed** — `/blog/reduce-claim-denials-2026-playbook`: Meta description changed
- **section-removed** — `/blog/days-in-ar-benchmarks`: Sections removed: typical ranges we see, block 5, block 7, block 10
- **description-changed** — `/blog/credentialing-timeline-guide`: Meta description changed
- **section-removed** — `/blog/credentialing-timeline-guide`: Sections removed: a practical 120 day runway
- **title-changed** — `/blog/patient-billing-experience`: Patient billing is now a revenue strategy, not a back-office chore | TruPaid Billing → Clear patient billing communication starts with the statement | TruPaid Billing
- **description-changed** — `/blog/patient-billing-experience`: Meta description changed

## Policy

- A page losing more than 20% of its words raises a **high** finding.
- Title/description changes and removed sections raise **review** findings so intentional edits are visible.
- Approve intentional changes by adding the URL to `baselineApprovedLosses` in
  `content-exceptions.json`, then refresh the baseline (below).

Baseline refresh: `npm run content:audit -- --update-baseline`
