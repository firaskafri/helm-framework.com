# Leapward attribution review

Reviewed locally on 18 November 2026. No commit, deployment, or external publication was performed.

## Reader and scope

The homepage offers optional AI transformation support to organizations after the framework guides, roles, and shared skills. HELM remains independently usable. Both footer layouts identify Firas as the creator and link to his personal profile and Leapward. Navigation, homepage search/social descriptions, framework version, and license terms remain unchanged.

Structured data identifies HELM as a CreativeWork, Firas as its creator, and Leapward as his workplace. It does not identify Leapward as the framework's publisher or copyright holder. The Updates record, generated changelog, and Updates RSS explain the reader-facing change.

## Review and verification

- Reviewed rendered desktop and mobile text, link destinations, section order, metadata, and no-JavaScript views for the homepage and Foundation footer. Checked attribution and schema on the licensing page as well.
- Screenshots were captured locally, but the review environment could not display image input. No screenshot-based visual approval is claimed.
- Formatting, ESLint, and Astro/TypeScript checks passed with zero diagnostics.
- All 24 unit tests passed, including creator, license, and workplace relationship checks.
- Update coverage against HEAD, generated content integrity, and public-content guardrails passed. Homepage Markdown and Updates RSS contain the new support information.
- Browser verification passed: 65 tests passed, 46 intentionally skipped by engine-specific configuration. The Leapward mobile/no-JavaScript test passed in Chromium, Firefox, and WebKit. Chromium responsive accessibility checks passed at 1280, 390, and 320 pixels. The browser runner restored the production build successfully.
- Source safety checks passed. The full `npm run check` stopped at the dependency audit: 30 vulnerabilities (1 low, 9 moderate, 20 high). Package manifests and lockfile were not changed. The browser suite was run separately after that blocker.

The changes have passed the applicable local content and interaction checks, but the full quality gate remains blocked by the dependency audit. Live indexing, ranking, share previews, and enquiry performance have not been verified.
