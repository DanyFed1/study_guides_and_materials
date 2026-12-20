# Visual coverage and sourcing

## Plan coverage with the book map

For every substantive chapter, record the concept, learning question, candidate figure and exact locator, and intended visual treatment. Include at least one stand-alone instructional image for each chapter. Use multiple complementary visuals for foundational or dense chapters, for example a star schema, a sample fact table, and a join counterexample. An icon, cover image, color accent, duplicated screenshot, or generic three-box arrow fails this requirement. Interactive HTML tables or sketches can complement image assets.

Use visuals to make tacit mechanics visible. Show cardinality, state changes, axes and units, data flow, side-by-side choices, real interface behavior, or aligned inputs and outputs. A worked figure should have enough example data to trace an outcome. Select the visual that best serves the learning objective, even when it differs from the book's most attractive figure.

## Source and verify each visual

1. **Inspect the PDF.** Inventory figures, tables, equations and code from the contents and page extracts. Render candidate pages at useful resolution and look at the original figure, adjacent explanation, caption, legend and footnotes. Record printed page and physical PDF page distinctly. For a table or diagram spanning pages, inspect the complete sequence.
2. **Choose a treatment.** Reuse/crop a source figure when the user has rights or its terms permit redistribution and it remains legible. Retain the figure reference and all marks essential to interpretation. Otherwise create a clearly labeled original redraw, worked illustration, or chart grounded in the verified figure or passage. Use a new layout, labels in original language, and valid illustrative values where appropriate. Preserve axes, direction, cardinality, ordering, boundary conventions and comparison basis. Label inferences and invented examples.
3. **Search when the PDF cannot supply a strong visual.** Search the internet by learning objective and desired visual form. Favor primary documentation, standards or academic figures, openly licensed materials, and original diagrams from project maintainers. Inspect candidates and prefer the one whose assumptions, version, clarity and information density best fit the lesson. Record title, creator, source URL, figure locator, reuse terms, and changes. Embed a reusable asset or redraw the established facts with source attribution if copying rights are unclear. External knowledge stays labeled as supplemental. Search even if an original redraw is the eventual choice when the PDF has no suitable example.
4. **Place at the point of use.** Put the visual beside the mechanism or worked example it explains. Give a plain-language alternative and a caption stating what the reader should notice. Repeat essential semantics in adjacent Markdown, the caption, or the alt text. Avoid color-only encodings. Render diagrams as SVG when practical, screenshots or photography as optimized raster images. Reserve interactions for tracing joins, revealing steps, comparing cases, or changing parameters with an informative result.
5. **Ship offline.** Use the [canonical figure syntax](authoring.md#instructional-figures). Store assets in `output/figures/`, using original or appropriately reusable artwork. The build embeds them as inert images. Capture a source URL as a clickable citation, separate from the offline image. Share the Markdown together with its relative assets. Keep raw source pages and intermediate crops in the local workspace.

## Visual QA

Count chapter coverage and distinct figures. Inspect every final image at working scale for clipped or overlapping labels, arrows, units, contrast and technical meaning. Test representative compact and dense figures in the HTML at phone and desktop sizes and with both themes. Verify that every image decodes while offline, fits the chapter width, and remains usable with keyboard-controlled enlargement where provided. Ensure that each caption and accessible description makes sense without sight, JavaScript, or the original site. Record coverage, source locators, and any omitted or unverified kind of visual in the quality report.

## Visual plan and acceptance evidence

In the chapter entry of `workspace/book_map.json` or a linked local inventory, keep the following for each planned image:

| Field | What to capture |
| --- | --- |
| Target | Chapter and stable record ID, the learner’s question, and the mechanism or comparison the visual must explain. |
| Source candidate | Book edition, figure/table/section, printed and physical PDF page, or exact external page URL. Record a useful locator for each shortlisted candidate. |
| Sourcing decision | Use the book asset, redraw, create a worked image, or use an external asset. If the PDF is unsuitable for a central objective, record the reason, web search terms or candidates reviewed, and why the final visual explains the concept best. |
| Attribution and reuse | Creator, title, source locator, applicable license or permission for reproducing third-party artwork, and whether the asset was cropped, annotated, redrawn or supplemented. Resolve uncertain rights by citing the source and generating an accurate original explanation from verified facts. |
| Meaning at the point of use | Adjacent canonical record, filename, concise caption, text equivalent, and any reading order or verbal legend needed to interpret it. |
| Acceptance | Check source fidelity, asset loads offline, text and colors read on phone and desktop, and any interaction is useful and operable. |

Choose candidates by explanatory fit first, then technical fidelity and provenance, legibility, and safe offline packaging. For a figure about a mechanism, check every arrow and direction. For a chart, check labels, scales, units and data meaning. For a screenshot, verify the product version and annotate only relevant controls. For a worked example, confirm every intermediate value against the caption and canonical text. Use a local review sheet for many visuals and revisit the actual Study record for layout and enlargement.

The build’s one-image-per-chapter check is the minimum coverage floor. Editorial review must also confirm that dense and foundational chapters have additional useful images, that each central concept which benefits from a visual has one, and that duplication or decoration has not inflated the count. Sample a meaningful figure for QA at each of the five widths in the [browser checklist](product-contract.md#browser-acceptance-checklist). Use only completed and attributed assets in the final build. Surface any material issue or unverifiable figure in the quality report before making a coverage claim.
