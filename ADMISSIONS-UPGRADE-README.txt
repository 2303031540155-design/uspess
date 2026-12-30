UPES WEBSITE CONVERSION UPGRADE
================================

Included
--------
1. Shared floating admissions dock on all 11 pages:
   - Apply Now -> official UPES application portal
   - Enquire -> shared enquiry modal
   - Call UPES -> toll-free helpline

2. Official UPES WhatsApp chat button:
   https://api.whatsapp.com/send?phone=917303468002

3. Shared enquiry form:
   - Full name, email, mobile, study level, programme interest and consent.
   - Validates required fields and Indian mobile format.
   - Opens the visitor's email application with a pre-filled email to enrollments@upes.ac.in.
   - The visitor must press Send in their email app.
   - The website does not store personal data or submit directly to UPES.

4. Admissions page:
   - 2027-28 application portal link.
   - Scholarship readiness checker (guidance only, not an eligibility decision).
   - Expanded FAQs.
   - Existing admission enquiry form now prepares an email draft.

5. Placements page:
   - Uses the currently published UPES homepage figures: 92% placements in 2024-25,
     1.3 Cr highest package (alumnus outcome), and 800+ recruiters on campus in 2025.
   - Adds a source-context note and a small featured-name strip for Microsoft, SLB and Meru.
   - Figures are from different reporting contexts and are not one cohort.

IMPORTANT BEFORE PUBLIC LAUNCH
------------------------------
- This is an independent website concept, not an official UPES system.
- Connect an authorised backend/CRM endpoint before claiming enquiries are submitted.
  Replace the mailto handlers with a secure HTTPS POST endpoint, add server-side validation,
  spam protection, consent logging, privacy notice and access controls.
- Confirm current admissions dates, programme lists, scholarship policy and placement
  statistics with UPES before publication.
- The WhatsApp link is the one exposed by the official UPES website at the time of research.
- The logo in this project is a concept asset, not an official approved logo.

Run
---
Extract the ZIP, open the project folder in VS Code, and run index.html with Live Server.
