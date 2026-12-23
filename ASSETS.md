# Asset links — TruPaid Billing website

Every image and logo used by the site lives in `public/` **and** has a public
remote URL listed here. The `<Photo>` component tries the local file first and
falls back to the remote URL automatically, so visuals stay intact even if binary
files are not transferred with the project.

The machine-readable version of this list is `public/assets-manifest.json`.

## Photography and illustration

| Local path | Remote link | Shows |
| --- | --- | --- |
| `/images/workflow-before.jpg` | https://raw.githubusercontent.com/suffyanibrar-ops/trupaid/arena/3a5e4680-trupaid/public/images/workflow-before.jpg | AI-generated illustrative workflow scene, disconnected-paperwork concept (not a client photo) |
| `/images/workflow-after.jpg` | https://raw.githubusercontent.com/suffyanibrar-ops/trupaid/arena/3a5e4680-trupaid/public/images/workflow-after.jpg | AI-generated illustrative workflow scene, shared-review concept (not a client photo) |
| `/images/hero-clinic.jpg` | https://images.pexels.com/photos/6627866/pexels-photo-6627866.jpeg?auto=compress&cs=tinysrgb&w=1200 | Care team reviewing revenue performance in a bright clinic office |
| `/images/clinic-interior.jpg` | https://images.pexels.com/photos/6627900/pexels-photo-6627900.jpeg?auto=compress&cs=tinysrgb&w=1200 | Clinician at the front desk of a modern medical practice |
| `/images/reception.jpg` | https://images.pexels.com/photos/4269274/pexels-photo-4269274.jpeg?auto=compress&cs=tinysrgb&w=1200 | Medical staff at a modern clinic reception |
| `/images/physician-portrait.jpg` | https://images.pexels.com/photos/19957222/pexels-photo-19957222.jpeg?auto=compress&cs=tinysrgb&w=1200 | Physician holding a tablet and taking notes |
| `/images/doctor-tablet.jpg` | https://images.pexels.com/photos/5234511/pexels-photo-5234511.jpeg?auto=compress&cs=tinysrgb&w=1200 | Doctor reviewing patient information on a tablet |
| `/images/provider-consult.jpg` | https://images.pexels.com/photos/4269941/pexels-photo-4269941.jpeg?auto=compress&cs=tinysrgb&w=1200 | Provider consulting with a patient in a clinical setting |
| `/images/doctor-patient.jpg` | https://images.pexels.com/photos/39192386/pexels-photo-39192386.jpeg?auto=compress&cs=tinysrgb&w=1200 | Doctor explaining results to a patient |
| `/images/care-team.jpg` | https://images.pexels.com/photos/7477715/pexels-photo-7477715.jpeg?auto=compress&cs=tinysrgb&w=1200 | Two colleagues reconciling claims at a desk |
| `/images/front-desk.jpg` | https://images.pexels.com/photos/7731330/pexels-photo-7731330.jpeg?auto=compress&cs=tinysrgb&w=1200 | Practice manager reviewing an agreement with a specialist |
| `/images/finance-team.jpg` | https://images.pexels.com/photos/7433837/pexels-photo-7433837.jpeg?auto=compress&cs=tinysrgb&w=1200 | Revenue cycle specialists reviewing a performance report |
| `/images/review-finance.jpg` | https://images.pexels.com/photos/12944726/pexels-photo-12944726.jpeg?auto=compress&cs=tinysrgb&w=1200 | Team comparing financial charts and a laptop |
| `/images/charts.jpg` | https://images.pexels.com/photos/7693243/pexels-photo-7693243.jpeg?auto=compress&cs=tinysrgb&w=1200 | Analyst reviewing claim and payment reports |
| `/images/meeting.jpg` | https://images.pexels.com/photos/7698819/pexels-photo-7698819.jpeg?auto=compress&cs=tinysrgb&w=1200 | Practice leaders reviewing figures at a meeting table |
| `/images/workspace.jpg` | https://images.pexels.com/photos/8927688/pexels-photo-8927688.jpeg?auto=compress&cs=tinysrgb&w=1200 | Clean desk with laptop and audit documents |
| `/images/consultation.jpg` | https://images.pexels.com/photos/7433837/pexels-photo-7433837.jpeg?auto=compress&cs=tinysrgb&w=1200 | Billing team consultation |
| `/images/specialist.jpg` | https://images.pexels.com/photos/17829429/pexels-photo-17829429.jpeg?auto=compress&cs=tinysrgb&w=1200 | Smiling physician in a white coat |

## Brand

| Local path | Remote link | Notes |
| --- | --- | --- |
| `/brand/trupaid-logo-official.png` | https://res.cloudinary.com/bxagjx0k/image/upload/v1798038034/Analysis_output_1.png | Official full-color TruPaid logo lockup, blue and orange (for light backgrounds) |
| `/brand/logo-dark.png` | https://trupaidbilling.com/wp-content/uploads/2025/12/Website-white-1.png | TruPaid Billing Services logo — full lockup, dark ink (for light backgrounds) |
| `/brand/logo-white.png` | https://trupaidbilling.com/wp-content/uploads/2025/12/Website-white-1.png | TruPaid Billing Services logo — full lockup, white (for dark backgrounds) |
| `/brand/mark-dark.png` | https://trupaidbilling.com/wp-content/uploads/2025/12/Website-white-1.png | TruPaid TP monogram — dark ink |
| `/brand/mark-white.png` | https://trupaidbilling.com/wp-content/uploads/2025/12/Website-white-1.png | TruPaid TP monogram — white |
| `/favicon.svg` | — | SVG favicon container using the preserved white mark on a deep-navy field |
| `/favicon.ico` | — | Multi-resolution 16/32/48px favicon, generated from the preserved white mark |
| `/favicon-16x16.png`, `/favicon-32x32.png`, `/favicon-48x48.png` | — | PNG browser favicon variants generated from the preserved white mark |
| `/favicon-192x192.png`, `/favicon-512x512.png` | — | Installable app icon sizes referenced by `/site.webmanifest` |
| `/site.webmanifest` | — | Web manifest with local icons and official brand colors |
| `/apple-touch-icon.png` | — | 180px Apple touch icon generated from the preserved white mark |
| `/og-trupaid.jpg` | — (generated locally) | Social share (Open Graph) image |

**Source of the original logo:** https://trupaidbilling.com/wp-content/uploads/2025/12/Website-white-1.png

If the official full-color asset fails to load, the header uses the preserved dark monochrome TruPaid logo asset; on a dark surface the footer uses the preserved white variant. The original artwork is not redrawn or recolored.

## Fonts

Webfonts are embedded directly in `src/app/globals.css` as base64 `@font-face`
data URIs (Schibsted Grotesk + Instrument Sans, latin subsets). No font files are
needed at build or runtime.


## Supplied brand and new site visuals

- `public/brand/trupaid-logo-official.png` is the supplied full-color official lockup (navy blue and golden orange) used on light surfaces. The original transparent dark and white variants remain preserved; the footer continues to use the white lockup on its deep-navy surface.
- `public/images/trupaid-hero-team.jpg`, `trupaid-clinic.jpg`, and `trupaid-analytics.jpg` are original generated editorial images now used across the hero, service pages, and related sections.
- Legacy image paths remain in `public/` as optimized local aliases so existing links and content remain reliable.


### Additional service and specialty photography

New, locally hosted images are provided for revenue operations, credentialing, patient support, cardiology, orthopedics, behavioral health, pediatrics, dermatology, and therapy. Specialty and service detail pages choose subject-matched imagery; local files avoid third-party image requests.
