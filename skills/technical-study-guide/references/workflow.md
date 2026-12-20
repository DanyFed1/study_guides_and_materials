# Execution and quality rubric

Use this sequence for a new guide. Adapt batch size and the workflow to the source, preserving the completed deliverables and checks.

1. **Discovery.** Read the full contents and identify title, source type, edition, author and subject. Define the audience and technical prerequisites, main themes, recurring principles, chapter relationships, and substantive chapter boundaries. Create `workspace/book_map.json` with identifiers, titles, original page ranges or section locators, topics, dependencies, provisional importance, and extraction challenges. Distinguish printed and physical PDF pages. Start the visual inventory.
2. **Prioritization.** Rank by foundational importance (suggested 25%), engineering applicability (25%), interview value (20%), agent applicability (15%), and information density (15%). Scores are editorial judgments. Allocate the global budget across chapters, reserving room for worked examples, assessment and visual captions. The default ceiling is substantive chapters × 800 unique words. Count unique explanations, visual text equivalents, examples, questions, answers and engineering rules. Exclude navigation and repeated renderings. Give foundational and high-dependency topics more room. Use Must know, Should know, and selectively Nice to know. Reallocate after analysis as needed.
3. **Extraction.** Process semantic batches sequentially. Use local tools such as Poppler or PyMuPDF and OCR when required and available. Use 25–40 pages by default, 10–20 for dense material and up to about 60 for light or repetitive sections. Prefer intact chapters or logical units, with limited overlap. Persist extracted text and notes locally. Capture mechanisms, formulas, assumptions, preconditions, meaningful exceptions, failure cases, page or section references, and ambiguities. Render and inspect actual diagrams, tables, equations, and code. Follow the visual sourcing protocol while processing each chapter. Keep context bounded.
4. **Synthesis.** Author one canonical knowledge base using the [schema](authoring.md). State a chapter mental model, what a technique solves, why it works, and when it breaks. Articulate decisions with costs, assumptions, alternatives, and invalid conditions. Capture operational rules with applicability, action, rationale, exception, verification and source. Mark invariants, recommended practices, heuristics and optional optimizations. Add concise, labeled original examples and failure diagnoses. Condense only after preserving qualifications. Flag dated, controversial, or version-specific guidance.
5. **Cross-chapter consolidation.** Audit terminology, references, prerequisite coverage, overlapping explanations, conflicting conditions and word allocation. Link related records. Keep meaningful differences between similar techniques visible.
6. **Assessment.** Create one bank linked to objectives and existing records. Cover the highest-priority concepts and trade-offs with a mixture of factual recall, explanation, comparison, application, failure diagnosis, architecture and cross-chapter reasoning. Prefer a limited set of high-value transfer questions. Verify every answer and the reasoning behind it.
7. **Representative chapter.** Exercise Study, Recall, Interview and Reference and check that the source’s images and examples read well at desktop and mobile sizes. Adjust the content model or interface before applying it at scale when the representative case exposes a general issue.
8. **Build.** Use the deterministic compiler. Keep extraction, editorial work, visual assets, and interface code separate. Output a single HTML file and canonical Markdown with its relative visual assets. Run the document and build validators, then test the standalone output.
9. **Quality assurance.** Revisit the source for every substantive chapter. Review citations, exact definitions, mathematical correctness, architecture, boundary cases and assumptions. Distinguish source knowledge, editorial inference, original examples, and externally sourced material. Verify externals against reliable sources. Fix material issues and document checks and limitations in `workspace/quality_report.md`.

## Keep progress on disk

Maintain `workspace/progress.json` with completed and remaining chapters, extraction, synthesis, visual sourcing and verification, source validation, app build, and outstanding issues. Resume from the existing map and verified artifacts after context changes. Proceed through chapter boundaries without routine confirmation.

## Review and report

Use this weighting to find weaknesses to fix, rather than to assign a convenient score:

| Review criterion | Weight |
| --- | ---: |
| Technical accuracy and fidelity to the source | 30% |
| Coverage and prioritization | 20% |
| Learning and retrieval effectiveness | 20% |
| Practical and interview applicability | 15% |
| AI interpretability and actionability | 10% |
| Clarity and concision | 5% |

Release only after every substantive chapter and its priority concepts are represented, figure coverage is adequate, questions have correct answers, principles retain their conditions, citations are valid, recorded word budget is met, and all four modes and progress features work without network dependencies. Verify that the canonical source carries the essential content and the build is reproducible. Report source page and chapter counts where applicable, final unique words and compression basis, counts of concepts, principles, visuals and shared questions, implemented learning functions, output paths, verification results and important limitations.

## Coverage map

The [complete original brief](original-brief.md) is the baseline. This map identifies where each requirement turns into authoring work, product behavior, or release evidence. Use the appropriate files when implementing a requirement or auditing an existing guide.

| Brief section | Apply it here | Evidence to record |
| --- | --- | --- |
| 1. Product objectives | [Skill outcomes](../SKILL.md) and [instructional design](product-contract.md#instructional-design) | A sample use case for each of the five outcomes. |
| 2. Deliverables | [Skill deliverables](../SKILL.md#deliverables-and-constraints) and [project layout](authoring.md#project-layout-and-build) | Canonical Markdown with local figure assets, a deterministic HTML build and a successful offline open. |
| 3. Content length and prioritization | Phase 2 above and [editorial rules](authoring.md#editorial-rules) | Chapter count, total budget, counted words, prioritization rationale and compression basis. |
| 4. Learning science | [Instructional design](product-contract.md#instructional-design) and [visual workflow](visuals.md) | Representative retrieval, recall schedule, cross-chapter transfer, and worked examples with useful figures. |
| 5. Canonical knowledge structure | [Canonical Markdown](authoring.md#canonical-markdown) | Stable IDs, full record fields, valid source locators, and meaningful links. |
| 6. Application modes | [Four modes](product-contract.md#four-modes-one-bank) | All four modes operate on the same content and assessment bank. |
| 7. AI readiness | [Editorial rules](authoring.md#editorial-rules) and [instructional design](product-contract.md#instructional-design) | A principle can be converted into a condition, action, rationale, verification and exception using its Markdown alone. |
| 8. Search and navigation | [Navigation and progress](product-contract.md#navigation-and-progress) | Search results deep-link to the correct record. Previous/next, history and mobile navigation work. |
| 9. Progress and personalization | [Navigation and progress](product-contract.md#navigation-and-progress) | Completion, ratings, due dates, difficult cards and bookmarks persist. Import, export, and storage denial are exercised. |
| 10. Source processing | Phases 1 and 3 above and [visual sourcing](visuals.md#source-and-verify-each-visual) | Page map, bounded extracts, uncertainty notes, and verified figure/table/equation locators. |
| 11. Execution workflow | Phases 1–9 above | Chapter-level status, consolidated content, representative chapter results, build and final QA. |
| 12. UI/UX | [Interface and engineering](product-contract.md#interface-and-engineering) | Visual and keyboard checks at the requested widths and in both themes. |
| 13. Engineering | [Interface and engineering](product-contract.md#interface-and-engineering) and [project layout](authoring.md#project-layout-and-build) | Bundle and rebuild checks, no runtime dependency, safe source display, and print styles. |
| 14. Project structure | [Project layout and build](authoring.md#project-layout-and-build) | Independent source, workspace, output and app locations with documented rebuild commands. |
| 15. Scientific and technical integrity | Phases 3, 4 and 9 above and [editorial rules](authoring.md#editorial-rules) | Mapped citations, preserved preconditions, tested assumptions and labeled external material. |
| 16. Content QA | [Review rubric](#review-and-report) | Source verification per chapter, complete answers and rationale, validated cross-links and word count. |
| 17. Application QA | [Browser checklist](product-contract.md#browser-acceptance-checklist) | Expected and observed results for each check with widths, browser and any unverified behavior. |
| 18. Context and progress | [Progress tracking](#keep-progress-on-disk) | Resumable chapter states and outstanding work in the progress file. |
| 19. Definition of done | [Release and report](#review-and-report) and [browser checklist](product-contract.md#browser-acceptance-checklist) | Delivered artifact paths, measurements, reproducibility, results and limitations. |
| Visual requirements added later | [Visual workflow](visuals.md) and [figure syntax](authoring.md#instructional-figures) | Figure count and chapter coverage, PDF inventory, web-fallback decisions, provenance and rendered QA. |

### Workspace checkpoints

Update progress when a chapter’s source mapping, extraction, synthesis, question review, figure review, or source verification changes state. Record paused work and unresolved ambiguities by chapter and source locator. On resumption, read the map, the tracker, and the relevant extracts before revisiting the book. Before release, reconcile the tracker with the canonical chapter IDs and quality report.

Use the release report to distinguish results established by the compiler, checks demonstrated in a browser, and editorial judgments reached by reviewing the source. When giving a compression percentage, state the denominator and its limitations. Word counts from unpaginated or unevenly extracted sources can be reported with the measurement basis or omitted with an explanation.
