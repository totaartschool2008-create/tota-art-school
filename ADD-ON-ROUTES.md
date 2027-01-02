# V3 additive routes

- `/admission-application` — new admission application form matching the supplied sample layout.
- `/institution-profile` — institutional name, contacts and document-supported Udyam details.

These routes are additive and do not change existing navigation or existing route files. To make the new admission option visible in the existing site's navigation menu, a later navigation-link-only edit to `app/page.tsx` will be necessary; it has deliberately not been made in this additive-only package.
