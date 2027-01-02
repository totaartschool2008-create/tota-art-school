TOTA ART SCHOOL WEBSITE — ENHANCED FRONTEND PACKAGE
==================================================

This package is based on the newly supplied tota-art-school-main(2).zip.
It keeps the existing static website, original assets, app.js admission flow,
Supabase public configuration, and the separate backend-nextjs starter.

Added / updated in this version:
- Full-width homepage background slideshow using the supplied school photos.
- English school title with Bengali title below it.
- Page-like client navigation: selecting a main menu destination displays that
  section as its own view rather than scrolling down the long homepage.
- Pay Fees removed from the top action links; it remains reachable from the menu.
- Confirmed management committee list and profile placeholders.
- Course stages and D1/D2/D3, A1/A2 dependent selection.
- Corrected admission form field overlay positions against the supplied artwork.
- Updated admission artwork contact order to 7001959346, 9609451341,
  9064540748, 7384461752.
- Added a browser-local student ledger, document preview generator, print/PDF
  actions, initial template styling controls, dynamic-field drag/drop preview,
  and slideshow image upload.

Deploy the static website from this folder using the existing Netlify publish
folder settings. Keep index.html, app.js, enhancements.js, config.js, styles.css,
manifest.webmanifest, sw.js and assets/ together.

IMPORTANT: Read IMPLEMENTATION-STATUS-BN.txt before deployment. Student ledger,
slideshow uploads and template settings are browser-local prototypes, not a
shared production database. Cashfree live checkout and secure server-side
payment verification are not enabled. Production Supabase schema/RLS, server
integration, role enforcement and payment webhooks remain required.
