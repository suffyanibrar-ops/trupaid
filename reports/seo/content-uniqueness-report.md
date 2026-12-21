# Content uniqueness report (SEO layer)

Generated 2026-12-21 · 35 commercial documents compared

Method: Jaccard similarity over 5-word shingles and TF-IDF cosine; the combined score is the mean of
both. Speciality pages are additionally compared **after stripping the specialty name**, so a page
that only swaps "Cardiology" for "Podiatry" cannot pass as unique.

| Check | Result |
| --- | --- |
| Service/specialty pairs at ≥ 50% combined similarity | 1 |
| Highest pair | /specialties/physical-therapy ↔ /specialties/occupational-therapy at 50.6% |
| Highest specialty similarity after name strip | 14.3% (physical-therapy ↔ occupational-therapy) |
| Specialty pages above the 80% templated threshold | none |

## Pairs above 50%

| Page A | Page B | Combined | Jaccard |
| --- | --- | --- | --- |
| `/specialties/physical-therapy` | `/specialties/occupational-therapy` | 50.6% | 13.9% |


Full article-level duplication, repeated-section detection, metadata and keyword checks remain in
`scripts/content-audit.ts` (unchanged) and run in CI alongside this report.
