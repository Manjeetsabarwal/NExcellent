# NCPL Corporate Website and Learning Platform

## Build
- Replace the starter home screen with a polished NCPL public website, using the requested brand palette and Inter, with responsive navigation and reusable public layouts.
- Add separate shareable pages for company information, services and individual services, internship programmes and details, learning, resources, contact, FAQs, student entry, and certificate lookup.
- Build the student, mentor, and admin experiences as separate application-style areas with role-specific navigation, realistic centralized mock records, responsive tables and panels, and functional frontend-only controls.
- Include validated enquiry, application, login-demo, and search forms, plus interactive filters, tabs, dialogs, loading/empty/error states, and explicit notices wherever a workflow is only a mockup.
- Keep all company contact, credential, affiliation, and verification details as labelled placeholders or sample-only records; do not imply operational login, submissions, certificate issuance, or persistence.

## Technical approach
- Use the existing TanStack Start file-based router, React, TypeScript, Tailwind v4, existing shadcn primitives, and lucide-react; the project does not use React Router.
- Keep mock data and shared entity types separate from page/layout code; keep public styling distinct from portal navigation and surfaces.
- Add page-specific metadata for every content route and update the existing routing test for the new routes.

## Validation
- Run the routing test and inspect the preview at desktop and mobile sizes, checking key navigation and mock form interactions.
- Check the latest build diagnostics and commit the finished changes.
