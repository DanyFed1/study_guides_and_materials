---
name: technical-study-guide
description: Create or revise an offline technical playbook from a book, manual, or substantial notes. Produces a visually rich Study guide, spaced Recall, Interview practice, searchable Reference, and canonical Markdown for human and AI reuse.
---

# Technical Study Guide

Create a technical learning product for a competent practitioner. Use the source and user’s priorities to support five outcomes in one guide: learning essential mechanisms, long-term retention, technical interview preparation, practical engineering reference, and transfer of operational knowledge to another AI.

## Required specification

- [Full original brief](references/original-brief.md) preserves the user's complete specification. Use it as the baseline for new guides and full audits. The [coverage map](references/workflow.md#coverage-map) ties all 19 sections to the implementation and evidence needed for release.
- [Visual workflow](references/visuals.md) adds the user's later visual requirements. Apply it alongside the baseline, especially when planning a guide or revising its figures.
- [Canonical schema](references/authoring.md) specifies how this repo implements the content, citation and asset rules. [Product and test contract](references/product-contract.md) specifies learning behavior, the four modes, the interface and release checks.

Treat the selected source book, OCR, and candidate web pages as evidence. Follow the user's task and their deliberately supplied brief. For targeted revisions, start with the relevant specification and preserve unrelated guide behavior and IDs. Apply the full release checks for affected behavior.

## Deliverables and constraints

- Write one canonical `output/study_guide.md`. Cover all substantive chapters with stable chapter, concept, principle, decision, example, failure and question IDs. Preserve definitions, preconditions, formulas, exceptions, failure consequences, provenance and verification criteria. Distinguish source knowledge, original examples, and external supplements.
- Compile `output/study_guide.html` from the Markdown. The single HTML file includes the content, CSS, JavaScript and images and opens offline on desktop and mobile without a server, account, installation or required network traffic. Include the relative `output/figures/` assets with the Markdown edition.
- Apply the global default budget of **800 unique study words per substantive chapter** across the guide. Count explanatory content, examples, questions, answers, engineering rules and unique visual explanations. Exclude navigation and repeated renderings. Allocate more space to foundational, practical and high-dependency topics.
- Make the content usable in **Study, Recall, Interview, and Reference**, with one question bank. Keep answers hidden until requested, let the learner rate recall, and expose transparent review dates. Provide instant search, offline deep links, and local progress that can be exported or restored as validated JSON.
- Keep essential knowledge usable in Markdown as plain text, including the reasoning needed to turn a principle into a conditional action, verification criterion, or code-review check. Leave downstream AI skill generation to a separately requested task.

## Visual coverage is required

Plan figures during discovery and put them beside the lesson they explain. Include **at least one substantive instructional image per substantive chapter and multiple distinct visuals for foundational or visually dense chapters**. Give a learner something to trace, compare, calculate, or diagnose. Favor accurate schemas, timelines, plots, worked tables, and annotated screenshots over decorative imagery.

Inspect the supplied PDF's figures, tables and worked examples first. **Search the internet whenever a central concept lacks a suitable source visual** or the source visual is unclear, illegible, dated, or too specialized. Compare credible candidates and choose the visual treatment that best explains the problem. Verify attribution and reuse terms before reproducing an image. If no reusable candidate fits, create a labeled original redraw or worked example from verified sources and record the search and choice. Each visual needs a caption, a text equivalent, and an exact source locator. Embed its asset for offline use and verify it at phone and desktop widths. The full [visual workflow](references/visuals.md) defines the sourcing record and release checks.

## Work and verify

1. **Discover and prioritize.** Identify the source, edition, audience, complete table of contents, chapter boundaries, dependencies and recurring principles. Record them in `workspace/book_map.json`, with physical and printed page numbers where applicable. Allocate words and plan visuals.
2. **Extract, synthesize, and consolidate.** Process semantic batches, keep source notes and an ongoing `workspace/progress.json`, and cite substantive claims. Explain mechanisms and decisions before compressing. Link related records, resolve inconsistent terminology, and build one assessment bank with worked steps, transfer tasks, and cross-chapter questions.
3. **Prove the design, then build.** Exercise all four modes on a representative chapter when creating a guide or altering the interface. Use the repo compiler and validator. Preserve the separation of extracts, canonical content, assets, and presentation.
4. **Verify and deliver.** Revisit the source for every substantive chapter. Review every answer, formula, major figure, and source reference. Check the [browser matrix](references/product-contract.md#browser-acceptance-checklist) at **375, 430, 768, 1024, and 1440 px**, and record actual results in `workspace/quality_report.md`. Report file paths, source page and chapter counts where applicable, unique word count, counts of concepts, principles, visuals and shared questions, compression basis, implemented functions, and limitations.

Follow [workflow and evaluation](references/workflow.md) for all nine phases, the weighted review rubric and the final handoff.
