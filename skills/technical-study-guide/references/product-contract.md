# Product and test contract

Use [the original brief](original-brief.md) as the requirements baseline. This file spells out how to author, build and test the reader’s experience. The [visual workflow](visuals.md) adds image coverage, sourcing and verification rules.

## Instructional design

| Learning requirement | Authoring and product behavior |
| --- | --- |
| Retrieval practice | Present the prompt before the answer. Ask for explanations, mechanisms, comparisons, architecture, failure diagnosis and application before revealing a concise corrective answer. Use factual recall for essential vocabulary and prerequisites. Favor productive recall over recognition or trivia. |
| Distributed practice | Put eligible, new and due cards in a dedicated local review queue. Show the next review date where useful. Grade retrieval explicitly and keep visits and answer reveals separate from completion or mastery. |
| Interleaving and cumulative practice | Mix a limited number of questions across related and previously studied chapters. Pair confusable choices and ask the reader to recognize which conditions justify one approach. Include spaced practice from older chapters in mixed review. |
| Elaborative interrogation | For key concepts and principles, state the problem, why the mechanism works, the assumptions it relies on, when it stops applying, and what breaks if it is violated. |
| Worked examples and self-explanation | Show the reasoning and the checks as steps that can be revealed independently where useful. Follow important examples with a similar but unfamiliar transfer problem. Ask the reader to explain why the result follows or why an alternative fails. |
| Visual explanations | Make architecture, flow, sequence, comparison and causality visible. Use interaction only where exploring the visual improves comprehension. Keep the essential lesson available as text. |
| Cognitive load | Establish a mental model, then essentials, implications, exceptions and testing. Keep essentials visible. Use disclosure for clarification, optional detail and answers. Keep navigation, typography and visual emphasis quiet and purposeful. |

The canonical text is independently useful and contains the same substantive knowledge as the HTML. Include definitions, relationships, formulas, implementation constraints, decisions, anti-patterns, references and validation criteria. Preserve technology specifics where they change applicability. Format operational knowledge so a later AI can derive “When condition, perform action because rationale. Verify criterion. Apply exception in context.” Use stable IDs and cross-references. Keep essential information available without color, interactive state, JavaScript, or a diagram. Reuse the canonical edition for AI knowledge transfer.

## Four modes, one bank

### Study

Provide chapter navigation, starting mental models, core concepts, principles, decisions, worked examples and important exceptions. Put sourced figures and cross-links at the point of use. Put active recall questions near major concepts, with answers hidden until requested. Keep core content visible and supporting detail expandable.

### Recall

Use stable flashcards generated from the same existing questions. Present one card at a time with the answer hidden and support graded self-assessment, chapter filtering, mixed-chapter review, a due-today filter, and prioritization of difficult or repeatedly failed cards. Provide keyboard reveal and rating controls that preserve normal typing, focus and browser shortcuts.

Use a transparent interval scheduler. **Again** means unable to recall and brings the card back sooner. **Hard** means partial or effortful recall and schedules a shorter interval. **Good** means accurate independent recall and may progress through 1, 3, 7, 14 and 30 days. Treat these intervals as adaptable defaults. Keep the same question identity across reloads, mode switches and progress imports. Expose the next review date and test the calendar arithmetic, including a date boundary and repeated failure.

### Interview

Filter by chapter, topic, question type and difficulty. Use the question types and difficulty levels in the [canonical schema](authoring.md#canonical-markdown). Make difficulty reflect reasoning complexity. For a substantial scenario give the reader the prompt and room to draft an answer independently, then offer a deliberately revealed model answer, expected reasoning, common mistakes and links to the relevant concepts. Use self-assessment against concise criteria. Leave automatic free-text grading out unless a reliable evaluator is available and the task calls for it.

### Reference

Group search and browsing by topic and real problem. Include definitions, architecture patterns, rules, formulas, constraints, anti-patterns and verification criteria. Standardize the principle card with its title or rule, when applicable, recommended action, rationale, exceptions, verification, and source. Link to the explanation in Study. Support copying principle text and code wherever the browser permits, with a manual selection path when automatic copying is unavailable.

## Navigation and progress

Offer instant client-side search of chapter titles, definitions, concepts, principles, decisions, failures, questions and terminology. Results show the matched record and location and link directly to it. Provide persistent desktop chapter navigation, collapsible mobile navigation, a visible mode switcher, previous/next chapters, and offline deep links supporting browser history. Keep common actions accessible without requiring a full-document scroll.

Track explicitly completed chapters, attempted questions, self-reported ratings, due dates, bookmarks and difficulty. Show a concise learning overview with completion, due cards, recall performance and resume. Persist non-sensitive local state using stable IDs and a versioned per-guide schema. Validate JSON imports, export progress, and allow operation with storage unavailable or corrupted. Describe progress as local with explicit transfer between devices.

## Interface and engineering

- **Desktop layout.** Combine persistent navigation and a readable main column. Add contextual contents only where they improve access to the material. Keep supporting panels subordinate to the reading and practice area.
- **Mobile layout.** Make navigation collapsible and easy to reach. Keep primary actions visible and touch targets appropriately sized. Prevent ordinary page overflow. Adapt diagrams to the screen and allow code to scroll independently.
- **Visual system.** Use restrained colors, strong typographic hierarchy, consistent spacing, distinct code and formula styling, subtle priorities, and meaningful callouts for rules and anti-patterns. Support readable light and dark themes. Use labels or patterns as well as color. Keep decorative labels, ornamental cards, oversized headings and animations out of the reading path.
- **Accessibility.** Use semantic HTML, navigable landmarks and headings, keyboard-accessible native controls, visible focus, meaningful labels, accessible disclosure, reduced-motion support and text equivalents for diagrams. Target WCAG 2.2 AA principles. Check the figure-enlargement focus and dismissal path if that control is present.
- **Architecture.** Keep one HTML file with bundled CSS, JavaScript, data, and images. Running it requires no backend, account, installation, CDN or API. Static hosting is optional. Prefer semantic HTML, reusable CSS tokens, vanilla JavaScript or TypeScript, and deterministic compilation. Keep heavy frameworks out unless there is a concrete benefit.
- **Safety and robustness.** Escape or sanitize source-derived content, display code as inert text, and bundle or pre-render math and highlighting as needed. Ensure visible controls work, invalid state fails gracefully, and browser storage contains non-sensitive application state. Include print styling without a separate PDF deliverable. Document reader use and rebuild in the README.

## Browser acceptance checklist

Run the following checks on the final, local output. Use representative captures at **375 px**, **430 px**, **768 px**, **1024 px**, and **1440 px**. Record browser, viewport, outcome and observed limitations. For width-sensitive checks, inspect legibility, focus visibility, overlaps, clipping, navigation reachability, and horizontal overflow. Check runtime errors and network requests as part of the run.

| ID | Check | Expected observation |
| --- | --- | --- |
| A01 | Standalone file | The distributed HTML opens directly with working navigation and content. |
| A02 | Disabled network | The app, assets and images load while offline. No required HTTP requests occur. |
| A03 | Chapter navigation and deep links | Chapter, previous/next, individual record and figure links reach their targets. A copied deep link opens the intended record. |
| A04 | Browser history | Back and forward restore the selected page or record through offline navigation. |
| A05 | Mode switching | Study, Recall, Interview and Reference show the expected content from the same underlying records. |
| A06 | Search and clear | Input filters instantly, results show location and can be followed, and clearing restores the default state. |
| A07 | Answer visibility | Prompts appear first. Answers stay hidden across Study, Recall and Interview until the reader reveals them. Interview drafting remains available. |
| A08 | Recall grading | Again, Hard and Good update the actual card’s status. Leaving a card ungraded does not mark recall or mastery. |
| A09 | Next review calculation | Due dates follow the declared schedule, with correct behavior for successful and failed recall and at a date boundary. |
| A10 | Chapter completion | Explicit completion can be seen in the overview and chapter nav. Loading a chapter does not mark it complete. |
| A11 | Bookmarking | A concept may be bookmarked, revisited, and unbookmarked. |
| A12 | Persistence on reload | Completion, progress ratings, due dates, bookmarks, theme or resume state persist as applicable. |
| A13 | Restricted storage | Study and practice remain usable when local storage is denied, absent, or contains invalid data. |
| A14 | Progress portability | A JSON export round-trips into a compatible guide. Invalid or incompatible imports do not replace valid progress. |
| A15 | Light and dark themes | Both themes remain readable, with sufficient contrast and visible interactive states. |
| A16 | Keyboard operation | Navigation, disclosure, search, grading and any figure dialog can be used without pointer input. Focus remains visible and ordinary typing still works. |
| A17 | Mobile navigation | Chapter navigation opens and closes, content remains accessible, and ordinary content fits the viewport. |
| A18 | Code and math | Sample code is inert, whitespace and highlighting are clear, and formulas remain legible without network dependencies. |
| A19 | Accessible figures | Every image decodes offline, has an accurate text alternative and provenance, and fits the reading layout. Inspect labels, units and any enlargement behavior. |
| A20 | Canonical consistency | HTML renders the Markdown’s claims, examples, diagrams, citations and Q&A without a second independently edited content source. |

Independently exercise deterministic validation of unique and stable IDs, valid cross-references, question-answer completeness, total word count, structured content and asset integrity, and scheduling behavior. Verify print media styles for Study and Reference. Use browser automation, human inspection, and content review where each can best establish the result. When browser automation is unavailable, perform the strongest available alternative and report the exact gaps. Describe observed results without claiming unexecuted tests.
