# Project memory

## Product intent & audience

- **HealthCure** — "An Integrated Machine Learning Solution for Comprehensive Medical Care"; healthcare SaaS dashboard for academic internship demonstration.
- Audience: academic/demo evaluators and healthcare-admin-style users; not for clinical use.
- Educational prototype only; must never claim clinical accuracy or validated predictions. Medical disclaimer required on assessment/prediction pages and footer.

## Brand personality & voice

- Professional, clinical, premium SaaS tone; clear and reassuring.
- No emojis, no oversized headings, no excessive gradients, no generic template feel.
- Labels always transparent that data is sample/illustrative and results are DEMONSTRATION-only.

## Visual design & UX direction

- **Stack:** Vite + React + TypeScript + Tailwind + Recharts + Lucide icons; `@/` path alias to `src/`; localStorage persistence; no paid APIs/keys.
- **Palette:** white / very light grey backgrounds, deep navy sidebar, subtle teal and blue accents.
- **Typography:** Inter; elegant, restrained sizes.
- **Components:** rounded cards, soft shadows, spacious layouts, professional charts.
- **Layout:** fixed collapsible left sidebar (logo + nav: Overview, Patient Management, Symptom Assessment, Disease Risk Prediction, Health Records, Health Insights, Settings); top nav with search, notifications, profile, breadcrumb.
- **States:** loading, empty, success/error states across pages; no dead buttons or placeholder pages.
- Responsive desktop-first; forms must validate inputs.

## Decisions, constraints & rationale

- Patient fields: ID, name, age, gender, contact, registration date; fictional demo data only.
- Risk prediction uses transparent rule-based demo logic returning low/moderate/elevated + 0–100 score, isolated in its own module so a Python ML API can replace it later without UI changes.
- Symptom assessment: multi-step form (details, symptoms, duration/severity, review) → illustrative results page.
- Health Records supports downloadable sample reports; Health Insights charts explicitly labelled "sample data".
- Settings: editable demo profile + preferences persisted to localStorage.
- No login/authentication, no paid third-party integrations.
- Recharts added for charts; otherwise stick to template defaults (JSX + Tailwind + Lucide).

## Open questions & assumptions

- Assumes localStorage is sufficient for demo persistence (no backend in scope).
- Assumes future ML integration point is the isolated prediction module; API contract not yet defined.
- No multi-user/role model; single demo profile only.