TOTA ART SCHOOL WEBSITE — RECOVERY BUILD

What was fixed:
- Restored a complete homepage and the main website sections.
- Kept the current full admission application and A4 preview IDs expected by app.js.
- Kept the current app.js, config.js Supabase settings, payment QR and official logo.
- Added the six real school photos to assets/ and used them on the homepage/gallery.
- Updated the public contact list and current school address in config.js.
- Bumped the service-worker cache name so deployed browsers request the restored homepage.

Deploy:
1. Extract this ZIP.
2. In Netlify, import the GitHub repository or deploy this folder.
3. Publish directory: the folder containing index.html (tota-art-school-main).
4. Build command: leave blank for this static site.
5. Do not replace config.js or app.js with older versions.

Important:
- Supabase settings were preserved, not tested against the live project.
- Check Supabase Storage/RLS and form submission in the deployed site before public launch.
- Check the MSME/affiliation wording against issued certificates before publishing.
