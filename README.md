# National Exchange — Nexilo CRM HTML Demo

A complete English-only, multi-page CRM mockup with **33 logical screens**, one additional password-reset state, a login entry point, and a screen-map page. No package installation, framework, CDN, internet connection or build process is required.

## Start the demo

1. Extract the ZIP completely, keeping the folder structure intact.
2. Open **index.html** (or login.html) in Chrome or Edge.
3. Sign in using either account below.

| Demo role label | Username | Password |
| --- | --- | --- |
| Agent | agent | Nexilo@123 |
| Administrator | admin | Nexilo@123 |

Both accounts deliberately expose every menu object for review. These are frontend demonstration credentials, not secure authentication or role-based authorisation. Direct page URLs remain accessible.

### Recommended: local server for shared demo data

For consistent saved data across pages, use a local HTTP server. Browsers can isolate storage for individual file:// pages.

- With Python 3 installed, Windows users can double-click **START_DEMO.bat**.
- Or run `python serve.py` from the extracted folder.
- Open **http://127.0.0.1:8080**. The server is bound to this computer only.
- Stop the server with Ctrl+C.
- If port 8080 is already occupied, use `python -m http.server 8081 --bind 127.0.0.1` and open http://127.0.0.1:8081.

Opening index.html directly still supports navigation and the UI. Use the local-server option to demonstrate records created on one page appearing on another.

## What is included

- Separate, editable HTML content for every screen. This is not one large routed application.
- Common navigation with **all menu objects**, arranged by workspace, customer care, quality, marketing, insights, administration and monitoring.
- A responsive navy/teal design, keyboard-accessible controls and a mobile menu.
- Record search, category/status filters, row selection, CSV export and modal entry forms.
- Browser-local demonstration records and saved preferences.
- Login, password recovery and reset previews.
- ACL classification, immediate enquiry closure and conversion to a linked ticket or callback.
- Ticket creation, assignment, escalation, resolution, closure and reopening previews. A resolution summary is required before resolving; the ticket must be resolved before closure.
- Callback creation, scheduling, attempt history and outcome validation.
- Task checklists and completion validation; linked tickets remain separate.
- Internal referral acceptance and response submission.
- SMS/email/mobile message composition previews, approved templates and browser-local message history.
- Service ratings, quality evaluations, campaigns, enquiries, audience execution and conversion screens.
- Reporting dashboards, master configuration forms, knowledge articles and monitoring views.

### Important demo boundaries

The data is illustrative. Calls, SMS, email, surveys, notifications, API tests and campaign launches are **simulated**. No external messages or real calls are made. Configuration fields do not implement live connectors; never enter production credentials. Password fields are not persisted by the configuration save feature.

Report figures are fixed sample snapshots. Report filters demonstrate date/team selection without computing live analytics. Sample SLA countdowns are illustrative labels, not a running SLA engine. Customer/remittance data is not connected to an exchange system. Most master/detail fields are page-level mock settings rather than a production data model.

Changes are saved only in this browser, where storage is available. Use **Reset demo** in the banner to clear this demo's saved data. It does not clear other websites' data. A password reset preview does not change the documented demo credentials.

## Replace one page later

For example, to replace Customer 360:

1. Edit or replace **customer-360.html** in the same folder.
2. Keep the filename so existing links continue to work.
3. Keep the shared references:
   - `<link rel="stylesheet" href="assets/styles.css">`
   - `<script defer src="assets/menu.js"></script>`
   - `<script defer src="assets/app.js"></script>`
4. Keep `<body data-page="customer-360">`, `<aside id="sidebar"></aside>`, the topbar, and `<main id="main">` if you want the shared shell.
5. Replace only the contents inside `<main id="main">` for a custom layout.
6. Keep the shared `#toast` and `#modal` elements if the replacement uses common interactions.

The HTML is readable and can be edited with VS Code. There is no compilation step. Changing a page does not require changing other page files.

## Shared source files

| File | Purpose |
| --- | --- |
| assets/styles.css | Colours, layout, cards, forms, tables, login and responsive rules |
| assets/menu.js | Full menu registry and original demo record seeds |
| assets/app.js | Navigation, filters, dialogs, record actions and browser-local storage |
| index.html | Entry point that opens login |
| screen-map.html | Clickable list of all 33 logical screens |
| serve.py | Optional Python standard-library local server |
| START_DEMO.bat | Windows shortcut to the optional local server |

### Common interaction hooks

- `data-page="tickets"`: identifies the active menu and form storage key.
- `data-action="create-ticket"`: opens shared ticket creation.
- `data-action="save-page"`: saves non-secret form values for this page.
- `data-action="export"`: downloads visible table records as CSV.
- `table[data-kind="tickets"]`: identifies a demo record collection.
- `tr[data-record]`: contains JSON metadata for a selectable record.
- `.table-search`, `.table-filter`: enable local filtering.
- `.detail-panel`: receives selected record summaries.

Keep the JSON in data-record HTML-escaped. User-supplied text is escaped before it is inserted into record tables. Changes to the original seed arrays are in assets/menu.js. If saved demo rows hide your updated seed data, use Reset demo.

## Complete screen map

| No. | Screen | Replaceable file |
| --- | --- | --- |
| 01 | Login | login.html |
| 02 | Forgot / Reset Password | forgot-password.html + reset-password.html |
| 03 | Agent Workbench / Home | workbench.html |
| 04 | My Profile & Preferences | my-profile.html |
| 05 | Customer Directory & Profile | customers.html |
| 06 | Customer 360 | customer-360.html |
| 07 | Activity & Communication Log — ACL | activity-log.html |
| 08 | Support Tickets & Complaints | tickets.html |
| 09 | Callback Management | callbacks.html |
| 10 | Follow-ups & Tasks | tasks.html |
| 11 | Internal Department Referrals | referrals.html |
| 12 | Customer Communications | communications.html |
| 13 | Customer Feedback & Service Rating | feedback.html |
| 14 | Agent Quality Review | quality-reviews.html |
| 15 | Campaign Management | campaigns.html |
| 16 | Campaign Enquiries / Leads | campaign-enquiries.html |
| 17 | Campaign Audience & Execution | campaign-execution.html |
| 18 | Campaign Outcomes & Conversions | campaign-outcomes.html |
| 19 | Customer Care Dashboard | care-dashboard.html |
| 20 | SLA & Escalation Monitor | sla-monitor.html |
| 21 | Agent Performance & Quality | agent-performance.html |
| 22 | Campaign Performance Dashboard | campaign-dashboard.html |
| 23 | Users, Roles & Agent Extensions | users.html |
| 24 | Branches, Departments, Teams & Queues | organisation.html |
| 25 | Enquiry & Ticket Classification | classification.html |
| 26 | SLA Policies & Business Calendars | sla-policies.html |
| 27 | Assignment Rules & Escalation Matrix | routing.html |
| 28 | Communication Templates & Notification Rules | templates.html |
| 29 | Integration Settings | integrations.html |
| 30 | Feedback & Quality Review Configuration | feedback-config.html |
| 31 | Campaign Sources, Segments & Consent Rules | segments.html |
| 32 | Knowledge Base & Approved Responses | knowledge-base.html |
| 33 | Integration & Notification Monitor | integration-monitor.html |

This is an editable implementation of the agreed design direction, not an exact pixel reconstruction of each generated image. The diagrams/branding are drawn with HTML/CSS rather than embedded screen images.
