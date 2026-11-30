# Terraform Cert Trainer 1.0.4 — Fundamentals & Workflow Expansion

Unofficial English-only study tool for Terraform Associate (004), Terraform 1.12. All quiz answers use selection or ordering controls; no typed answers are graded.

## Release highlights
- 851 active questions, 185 concepts, 48 levels, 37 objectives, 8 domains. Adds 200 original intermediate/advanced questions across objectives 1a–3g and expands all 70 concept explanations in those objectives.
- 533 single choice, 132 multiple answer, 185 true/false, 1 ordering. Every new question offers four or five options. Each objective in the first three domains has 32–35 active questions; later domains retain their 1.0.3 question pools (17–18 each).
- 370 theory, 325 scenario, 72 HCL, 69 CLI and 15 plan-analysis questions. These are focus categories, not additional input mechanisms. Code examples are static exercises.
- All graded answers use radio buttons, checkboxes, or ordering arrows. Unknown formats, including legacy fill/text, are explicitly rejected. Check answer remains disabled until the required number of choices has been selected. Multiple-answer controls display the selection count and prevent over-selection. Correct and incorrectly selected choices are highlighted after submission. Practice length uses a dropdown (5, 10, 15, 20, 30, 50, 100, or all available).
- Corrected three remaining Slovak provider explanation strings. Preserved all 651 active question IDs, answers, option sets/order, concepts and objectives from 1.0.3; all 407 retired question mappings and 48 level IDs remain unchanged.
- Selection and mastery logic remain consistent with 1.0.3. No change to IndexedDB database name, object store or backup schema.

## Update on GitHub Pages
1. In your existing version, choose **Backup → Export JSON** and save the backup.
2. Extract this ZIP. Upload all release files to the same repository root and publishing branch, including `index.html`, `sw.js`, `app-1.0.4.js`, `engine-1.0.4.js`, `content-1.0.4.json`, `style-1.0.4.css`, the unversioned compatibility copies and manifest/icons. Do not mix files from different releases. Old versioned files may remain but the current shell does not use them.
3. Commit; check that GitHub Pages deployment has completed successfully. Stay on the same origin and repository path.
4. Open online and check the header reads **v1.0.4**. Close other app tabs and press Ctrl+F5 if necessary. If an update banner appears, click Reload after completing your round.
5. If you see v1.0.1 or a typed question, you are not running the current quiz renderer. First confirm that GitHub Pages actually deployed the new files. On versions with it, use **Backup → Refresh app (keep progress)**. Otherwise open browser DevTools (F12), Application → Service Workers → Unregister the worker for this app. Reload online with Ctrl+F5. Do not use Clear site data or delete IndexedDB unless intentionally resetting progress. If you need to delete a cache manually, delete only this app's Cache Storage entries, not IndexedDB. Export before updating.
6. Check your history and completed levels. If necessary use Backup → Import JSON (which replaces progress). New-version backups are not guaranteed compatible with older releases.

## Local installation
Serve the extracted directory via HTTP, for example `python3 -m http.server 8000`, and open `http://localhost:8000`. Do not open index.html via file://. GitHub Pages can serve all files directly. No paid backend or cloud deployment is required. Offline use requires successful service worker installation online. Documentation links require internet access.

## Learning and data
Learning Path: read the concept explanations, then complete a 15-question round; 12/15 unlocks the next level. Practice is available regardless of unlocked levels; a filtered pool can produce fewer questions than the selected count. Review and retry mistakes after a round. Consolidation requires latest correct foundational and application evidence, not repeated variants alone. Content is separate from IndexedDB (`tf-cert-trainer`, store `progress`, key `current`, schema 1). Existing progress is compatible at schema and ID level, but browser migration needs live testing.

## Testing
Run `node tests/engine.test.mjs` (Node 22+). The structural and logic tests passed; the browser smoke test is included for further testing, but browser navigation was blocked in the authoring environment. See TEST-REPORT.md. The new questions are manually authored training material aligned to the official objectives, not actual exam items. No complete individual source audit, Terraform CLI execution, or browser/service-worker end-to-end verification is claimed.

## Primary sources
- https://developer.hashicorp.com/certifications/terraform-associate
- https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-review-004
- https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-questions-004
- https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-study-004
Each question has a documentation reference, which may be topical rather than a precise supporting paragraph.

## Roadmap
Next: 1.0.5 HCL & Modules Expansion; 1.0.6 State & Maintenance Expansion; 1.0.7 HCP Terraform Expansion; 1.0.8 Complete Content Audit; 1.0.9 Learning Engine Stabilization. Adaptive Learning (1.1) and Exam Simulator (1.2) are not implemented yet.
