# Authoring a guide

Run commands from the project root. `--guide` selects a project folder with `workspace/book_map.json` and `output/study_guide.md`. Without it, the included warehouse example is selected.

## Source map

Scaffold with `scripts/new_guide.py`, then populate the chapter list before extracting or building. Use stable IDs and exact matching titles in the map and Markdown. For a source with no chapters, use coherent sections as chapters.

```json
{
  "guide_id": "service-reliability",
  "title": "Service Reliability Notes",
  "authors": ["A. Example"],
  "citation_mode": "sections",
  "chapters": [
    {
      "id": "CH01",
      "title": "Measuring availability",
      "dependencies": [],
      "main_subjects": ["event-based availability"],
      "importance": "Must know",
      "priority_score": 95,
      "extraction_challenges": "The source switches from request counts to time windows in a separate section."
    }
  ]
}
```

**Required map fields** include `guide_id`, `title`, and the ordered `chapters` array. Use a unique lowercase, hyphenated `guide_id` across guides you distribute. The app uses it to scope progress. `short_title` optionally shortens the header. `authors`, `edition`, and `copyright_year` can add source context. `maximum_words` defaults to 800 times the number of chapters. Use chapter fields such as `dependencies`, `main_subjects`, `importance`, `priority_score`, and `extraction_challenges` to capture editorial intent.

| `citation_mode` | Map fields and citation convention |
| --- | --- |
| `sections` | Put recognizable section titles in `Source`, such as `Availability § Request-based calculation`. Chapters can omit page ranges. |
| `pdf` | Set top-level `pdf_pages` to the PDF’s physical page count. Give every chapter an inclusive `pdf_pages: [first, last]` range, counting from 1. Cite those physical page numbers. |
| `printed` | Map both `printed_pages` and `pdf_pages` for each chapter. Each pair of ranges must cover the same number of pages, with its own offset. Cite the printed numbers. Use physical mode for sources with skips inside a mapped chapter or incompatible pagination. |

For paginated sources, write references such as `p. 7` or `pp. 12–15, 17`. For a PDF with no usable text layer, inspect the source or prepare an OCR copy before extracting. Extraction checks that the PDF page count matches the map. Verify title, edition, and boundaries yourself before using an extract.

## Canonical Markdown

Use `## CHxx | Chapter title`, then `**Mental model.** One to two sentences.` Record headings take the form `### CHxx-Kxx | Record title`. IDs use at least two digits and remain stable across edits. Put one field per line, using `**Field.** Value`. Each record requires `Priority`, `Topic`, and `Source`. The app uses the priority values `Must know`, `Should know`, and `Nice to know`.

| ID kind | Required record fields |
| --- | --- |
| C (concept) | `Knowledge` |
| P (principle) | `Rule type`, `When applicable`, `Recommended action`, `Rationale`, `Exceptions`, `Verification` |
| D (decision) | `Decision`, `Trade-off` |
| E (worked example) | `Scenario`, `Step 1`, `Transfer`. Add further numbered steps where useful. |
| A (anti-pattern) | `Failure`, `Correction` |
| Q (question) | `Type`, `Difficulty`, `Related`, `Prompt`, `Answer`. Add `Expected reasoning` and `Common mistakes` for Intermediate and Advanced questions. |

Each chapter needs at least one concept, principle, and question. A question’s `Related` field uses a comma-separated list of known chapter or record IDs. Free-text fields can use these IDs as cross-links. Difficulty is `Foundational`, `Intermediate`, or `Advanced`. Valid question types are `Foundational concepts`, `Explain why`, `Compare alternatives`, `Architecture and design`, `Debugging and failure diagnosis`, `Real-world case studies`, and `Cross-chapter problem-solving`.

In an example, an optional `**Code.**` field is followed by a fenced block with any language tag. Code is displayed as escaped text. SQL has simple built-in highlighting. For a three-stage diagram on a concept or principle, use `**Diagram.** Start → Transition → Result`. The optional comparison matrix for an example uses `**Matrix.** Row A = Item 1, Item 2 | Row B = Item 2, Item 3`. Preserve the reasoning and any essential implications in the prose.

### Minimal chapter example

```markdown
## CH01 | Measuring availability
**Mental model.** A request-based availability measure counts successful eligible events within an agreed window.

### CH01-C01 | Request availability
**Priority.** Must know
**Topic.** Measurement
**Source.** Availability § Request-based calculation
**Knowledge.** Divide eligible successful requests by all eligible requests in the same window.

### CH01-P01 | Aggregate counts before dividing
**Priority.** Must know
**Topic.** Measurement
**Source.** Availability § Aggregation
**Rule type.** Invariant
**When applicable.** Combining request availability across populations of different sizes.
**Recommended action.** Add each population's eligible request counts and successful request counts separately, then divide the combined successes by the combined requests.
**Rationale.** Averaging the populations' rates gives every population equal weight.
**Exceptions.** Use a separately labeled population-weighted measure if that is the intended metric.
**Verification.** Recalculate from a small event sequence with unequal population sizes.

### CH01-Q01 | Weight the regional rates
**Priority.** Must know
**Topic.** Measurement
**Source.** Availability § Aggregation
**Type.** Foundational concepts
**Difficulty.** Foundational
**Related.** CH01-C01, CH01-P01
**Prompt.** One region has 9 of 10 successful requests and another has 90 of 90. What is combined request availability?
**Answer.** Combine the counts. The result is 99 successful requests divided by 100 eligible requests, or 99%.
```

This example illustrates the file format with a fictional source. For a real guide use the source's actual sections, definitions, and qualifications.

## Instructional figures

Insert a Markdown image and its metadata inside the corresponding concept, principle, decision, example, or failure record.

```markdown
![Two timelines show the version key changing on June 1.](figures/version-keys.svg)

**Figure caption.** Resolve facts to the version valid at event time.
**Figure source.** Original redraw from Example Author, Fig. 4.2, printed p. 40.
```

For external material, include the source and license or adaptation context in `Figure source` and an HTTPS `**Figure URL.**` linking to the underlying source. Keep figure paths relative to `output/`, using lowercase filenames with hyphens and SVG, PNG, JPEG or WebP assets. Each record can carry one image. Use another meaningful record when a second figure explains another aspect. The Markdown renders figures with the accompanying folder; the HTML embeds their bytes during the build.

Use public citation URLs free of credentials or private access parameters. The compiler accepts static SVG drawing and text elements with presentation attributes and local fragment references. For artwork that relies on scripts, stylesheets or external resources, export a clean static SVG or a raster image and check the exported metadata before sharing.

New scaffolds set `visuals_required` in the map so the compiler checks one sourced image per chapter. Follow the [visual workflow](visuals.md) to plan multiple images for important mechanisms, validate source fidelity, and test the rendered results. The legacy inline `Diagram` and comparison `Matrix` fields can add context but do not fulfill the image coverage requirement.

## Editorial rules

Use the mental model to state both the main idea and the problem it addresses. In core knowledge, include mechanisms, relationships, definitions, assumptions, terminology, formula variables and units, and prerequisites where needed. Keep technical constraints that change how the reader would apply the concept.

- **Principles.** Use `Rule type` to distinguish invariants, recommended practices, context-dependent heuristics, trade-offs, and optional optimizations. State applicability and failure consequences in the relevant fields. Make the verification observable, for example a row-count invariant, a reconciliation, a test input with an expected result, or a design constraint.
- **Decisions.** Explain when to use the technique, when it fails, what assumptions it needs, how it compares with alternatives, and what costs and constraints matter. Use the `Decision` and `Trade-off` fields to preserve that reasoning.
- **Worked examples.** Keep input, intermediate decisions and output coherent. Explain the reason for each non-obvious step. Label invented values or a constructed scenario, and add an unfamiliar independent transfer task where useful. Use a figure when a diagram or small worked table clarifies the calculation.
- **Failure records.** State the trigger or underlying cause, what a reader would observe, and how to prevent the failure or verify a correction.
- **Questions.** Tie prompts to one or more stable IDs and cover conceptual, practical, and transfer objectives. In a substantial scenario, provide concise expected reasoning, common mistakes and links, even if the label is foundational.

Cite each substantive claim with a verifiable page or section through the nearest record. If one record synthesizes several pages, make the scope of each citation apparent in the prose. Distinguish the source’s claims, editorial inference, original examples, and external supplements with clear wording. Revisit ambiguous passages and acknowledge versions or boundary cases that change a rule. Remove duplicate explanations and low-value detail before using collapsible sections to present real supporting material.

For an AI-readiness spot check, choose a principle and derive an instruction of the form “When condition, perform action because rationale. Verify criterion. Apply exception when context.” If the wording is guesswork without a diagram or UI state, add the missing condition or test criterion to the canonical record.

## Project layout and build

The repo keeps canonical Markdown in `output/` so readers can find it beside the HTML. This is the authoring source and the shared export. The parser lives in `scripts/build_guide.py`. A separate parsing entry point is unnecessary in this layout.

| Location | Role |
| --- | --- |
| User-provided PDF, notes or source directory | Source evidence, retained separately from generated study material. |
| `workspace/book_map.json` | Chapters, printed and physical pages, priorities, dependencies, and visual plan. |
| `workspace/extractions/` | Page-delimited processing extracts and local notes. |
| `workspace/progress.json` | Resumable extraction, synthesis, question and figure review, source verification, and build status. |
| `workspace/quality_report.md` | Editorial and test evidence, metrics, and limitations. |
| `app/` | Shared HTML, CSS and JavaScript for the four modes. |
| `scripts/` | Scaffold, extract, build, and validate commands. |
| `output/study_guide.md` and `output/figures/` | Canonical record source and adjacent image assets for the Markdown edition. |
| `output/study_guide.html` | Compiled single-file application. Distribute this file by itself for studying. |
| `README.md` | Reader quick start and rebuild instructions. |

Use `scripts/new_guide.py` for a new project and `scripts/extract_pdf.py` after mapping a PDF. Use `python3 scripts/build_guide.py --guide guides/<slug>` and `python3 scripts/validate_guide.py --guide guides/<slug>` after changing the Markdown or figures. Omit `--guide` for the repo’s included example. Record the verified build and checks in the guide’s quality report.
