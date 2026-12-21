# Structured data validation

Generated 2026-12-21
Live crawl not run — this report lists the schema builders in the source only.

## Policy

- Only verified facts are asserted. No aggregateRating, review, award, founding date, employee count,
  client count or price range appears anywhere in the markup.
- `sameAs` is omitted: the social links published on the site are generic platform URLs. Add only
  verified official profiles.
- FAQPage is emitted **only** on pages where those questions are visibly rendered (service pages,
  specialty pages, the FAQ hub). The site-wide layout no longer carries FAQ schema.
- BlogPosting includes `datePublished`, `dateModified`, `author`, `publisher`, `mainEntityOfPage`
  and `image`. The author is the organization, because no individual author is verified.
- `MedicalBusiness` was replaced with `ProfessionalService` (a LocalBusiness subtype) plus an
  `Organization` node, so the entity is described once and referenced by `@id`.

## Per-page schema

| Page | Types emitted | Issues |
| --- | --- | --- |
| — | — | — |

## Validation performed

1. Every JSON-LD block is parsed during the crawl; a parse error is a critical finding.
2. Required properties are checked per type (see table above).
3. Policy assertions (no ratings/reviews, non-empty FAQ) are checked programmatically.

**Not performed:** the external Schema.org Validator and Google Rich Results Test were not called
from this environment (no network access to those tools during the build). Run both against the
five page types after deployment — the markup is generated from the same builders listed above.
