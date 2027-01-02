# Admission form add-on

- New route: `/admission-application`
- New institutional profile route: `/institution-profile`
- New assets: `public/images/tota-school-logo-supplied.jpg` and `public/images/tota-school-admission-header-supplied.jpg`
- Existing V3 files were not edited. The new form is an additional route, separate from the existing `/admission` payment form.
- The new admission form follows the supplied one-page sample's sections and navy table styling: Basic Information, Educational Information, Address Information, Guardian Information, signatures, and Office Use Only.
- Applicant photo upload/preview is positioned in the top-right photo box.
- Print and Download PDF controls use the browser print dialog; select “Save as PDF” to download.
- After form submission, the confirmation state exposes “Pay to Next” linking to the existing `/payment` route.
- Current limitation: this is a front-end prototype. It does not persist form data, issue a permanent application number, upload files to a server, or automatically associate the application with a payment record. Backend/database and secure file storage integration are still required before public production use.
- Aadhaar field is optional, not mandatory, to avoid unnecessary collection of a highly sensitive identity number.
- The supplied header image's accreditation/recognition wording was not copied as factual text because the supporting certificates were not supplied. The form uses only the Udyam registration fact supported by the certificate.
