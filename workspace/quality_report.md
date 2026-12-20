# Playbook quality report

## Source coverage

The supplied PDF of Kimball and Ross’s second edition contains 447 physical pages. The guide covers the 17 numbered chapters. Printed page 1 is PDF page 27. The glossary, index, front matter, and interchapter blank pages are outside the study-content budget. Four chapters continue past the printed start of their summary and the map includes those continuation pages.

The editorial pass used the table of contents, chapter extracts and source figures. Printed references were checked against chapter bounds, then the main mechanisms and qualifications were compared with the relevant passages. The checks below list representative anchors. The examples, scenarios and validation criteria apply the source ideas to new situations. Chapter 17 includes a separately attributed NIST recovery-planning visual as an external supplement.

| Chapter | Source anchors checked, printed pages |
| --- | --- |
| CH01 | Warehouse layers and presentation, 6–16. Fact grain and measure additivity, 16–23. |
| CH02 | Design order and scan grain, 30–38. Promotion coverage, 46–50. Dimension surrogates, 58–62. |
| CH03 | Inventory observation types, 69–76. Bus matrix, 78–82, including Figure 3.8. Conformance, 82–87. |
| CH04 | Procurement grain boundaries, 89–94. Type 1, 2 and 3 changes, 95–105. |
| CH05 | Currency and allocation, 119–122. Fulfillment and fact types, 128–135, including Table 5.1. Live partition constraints, 135–139. |
| CH06 | Customer normalization and profile dimension, 146–159. Closure bridge and total scope, 161–168. |
| CH07 | Ledger snapshot and journal postings, 175–180. Budget changes and comparison facts, 180–185. |
| CH08 | Employee effectivity, 188–193. Audit flags and keyword groups, 193–198. |
| CH09 | Joint ownership, 204–205. Range bounds and historical balances, 207–210. Core and custom schemas, 210–215. |
| CH10 | Fact and dimension design review, 220–226. Location and geocoding, 226–227. |
| CH11 | Segment and trip grain, 230–234. Local and absolute times, 239–241. |
| CH12 | Admissions and factless events, 244–249. Facilities coverage and attendance, 249–252. |
| CH13 | Billing and diagnosis bridge, 258–265. Sparse observations, 269–271. Retroactive changes and accounting exceptions, 271–274. |
| CH14 | Identity limits and page semantics, 281–292. Session, event and aggregate facts and their integration, 292–300. |
| CH15 | Policy snapshots, 315–318. Claim transaction, lifecycle and consolidation, 322–326. Modeling pitfalls, 326–330. |
| CH16 | Readiness and requirements, 332–347. Staging and unresolved keys, 358–362. Deployment and growth, 364–369. |
| CH17 | Data-use accountability, 375–379. Recovery dependencies, 379–383. Outsourcing trade-offs, 385–387. |

Conformance, fact grain, and temporal lookup are reused across cases. Historical platform and policy commentary is identified in context. The accounting and insurance exercises require explicit reporting definitions and independently reconciled component totals. Quiz arithmetic and example outcomes were checked, including the 11% chain return rate, 4.40 realized unit price, and 9 plus 3 freight allocation. The SQL coverage example was executed against SQLite with duplicate use events and out-of-scope events.

## Release metrics

- 9,060 unique study words against a 13,600-word limit. The count includes record titles, substantive field text, figure descriptions and captions, and SQL. It excludes labels, metadata and repeated views.
- 25 concepts, 19 principles, 9 decision frameworks, 9 worked examples, 4 anti-patterns and 27 shared recall and interview questions.
- Approximately 93.8% fewer words than the 145,382 whitespace-delimited tokens in the substantive chapter extracts. The source count includes some running headers and PDF extraction artifacts.
- The HTML and Markdown knowledge records matched exactly in validation. Two successive builds yielded the same SHA-256 digest.
- The build checks stable ID form and uniqueness, chapter ordering, valid source page ranges, cross-reference targets, required fields and assessment criteria. The validation script checks available extracted page markers and verifies that the standalone HTML matches a fresh compilation. The browser test checks sample SQL display and copying.

## Visual release

The guide includes 26 instructional SVG images across all 17 substantive chapters. Twenty-five are original illustrations or redraws based on Kimball and Ross. Chapter 17 has an original warehouse adaptation of the phases shown in NIST SP 800-34 Rev. 1, Fig. 4-1. The existing interactive Chapter 3 bus matrix is available in addition to the images. [NIST source figure](https://nvlpubs.nist.gov/nistpubs/legacy/sp/nistspecialpublication800-34r1.pdf#page=48)

The editorial review inspected 32 source PDF pages as rendered images and used the page-delimited extracts to verify further source passages. Each figure has an adjacent caption, an alternative description and a provenance note in the canonical Markdown. The HTML embeds these assets locally. The Markdown uses relative links and travels with its adjacent `figures/` directory.

Representative content includes a keyed sales star, sample receipt lines, an inventory comparison timeline, a Type 2 effective-date example, a weighted freight allocation, a relationship bridge, a coverage anti-join, and parallel warehouse-delivery tracks. The source figures were redrawn for readability with illustrative values where useful. No screenshots of the copyrighted book are embedded in the deliverables.

## Browser verification

Headless Chrome opened the standalone file with network access disabled. The tests observed zero HTTP requests and zero unhandled runtime exceptions. They exercised all four modes, direct links, history, instant search and clear, hidden answers, keyboard reveal and grading, schedule progression, completion, bookmarks, persistence, invalid and valid progress imports, export, storage denial, both themes, the bus matrix, highlighted SQL, plain-text formulas, image descriptions and captions, print-media styles, and both clipboard code paths using an injected browser API and a selection fallback.

The suite ran each mode at 375, 430, 768, 1024 and 1440 pixels and checked the document width against each viewport. Screenshot review caught narrow-screen filter clipping. Earlier filter clipping was corrected. For the visual release, the browser suite also decoded all 26 figures with networking disabled, checked that each figure fit a 375-pixel viewport, and verified direct figure navigation and keyboard dismissal of the enlargement dialog. Contact-sheet review flagged cramped labels, which were shortened before the final test pass.

## Limits

Browser testing used Chrome viewport emulation. Safari, Firefox, physical mobile devices and a manual screen-reader audit were outside the test run. Print-media styles passed computed-style checks. Physical print output was outside the test run. Clipboard copying uses the available browser API or selects the text for manual copying. Progress uses browser-local storage and explicit JSON transfer. File-URL storage behavior depends on the browser. The guide selects high-value modeling practices from every chapter and gives less space to technology forecasts and industry-specific variants.

## Release security inspection

The review covered files eligible for commit, the standalone HTML and its figures, the build pipeline, and local progress handling. The checkout had no commits or remotes at inspection. A pattern-based scan found no likely secrets, private-key blocks, personal email addresses, or machine-specific paths in the candidate publication files. Original PDFs, extracts, learner progress exports and common credential file formats are ignored. The released figures are authored SVGs.

Two source-derived label paths now consistently escape text before drawing worked examples and matrix summaries. The generated HTML’s Content Security Policy pins the bundled script and stylesheet by hash and blocks network connections, forms, and embedded objects. Bundled images are permitted. External citation links are explicit reader actions and use a no-referrer policy. The compiler checks figure paths and raster signatures and rejects SVG content outside a static drawing profile. [MDN Content Security Policy guidance](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)

Five project regression tests and the generated-output validator passed. In isolated Chrome, the connection policy actively blocked a test request, the guide made zero HTTP requests during the offline run, all 26 figures loaded, and the normal navigation, dialogs, review and progress controls passed. The isolated browser was closed after testing.

This is a scoped local review. Secret detection is pattern-based. The review did not cover the host system, future input files, other browser engines, or a third-party deployment.
