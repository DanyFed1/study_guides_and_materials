"""Verify canonical content, source-map bounds, and the standalone build."""
from collections import Counter
import json
import re

from build_guide import compile_html, parse
from guide_project import page_marker, project_arguments, read_book_map, require

MARKER = re.compile(r"^=== (?:Printed p\. \d+ \| )?PDF p\. \d+ ===$", re.MULTILINE)


def validate(project):
    book = read_book_map(project)
    chapters, words = parse((project / "output/study_guide.md").read_text(encoding="utf-8"), book)
    html = (project / "output/study_guide.html").read_text(encoding="utf-8")
    require(html == compile_html(chapters, book, project), "HTML does not match the canonical Markdown, figures and app sources. Rebuild the guide.")
    require(not re.search(r'<(?:script|link)\b[^>]+(?:src|href)\s*=', html), "External script or stylesheet")

    checked = 0
    extracted_words = 0
    expected = 0
    for chapter in book["chapters"]:
        if "pdf_pages" not in chapter:
            continue
        expected += 1
        path = project / "workspace/extractions" / f"{chapter['id']}.txt"
        if not path.exists():
            continue
        raw = path.read_text(encoding="utf-8")
        first, last = chapter["pdf_pages"]
        markers = [page_marker(chapter, book["citation_mode"], number) for number in range(first, last + 1)]
        require(MARKER.findall(raw) == markers, f"Extraction page mismatch for {chapter['id']}")
        extracted_words += len(MARKER.sub("", raw).split())
        checked += 1

    counts = Counter(record["kind"] for chapter in chapters for record in chapter["records"])
    report = {
        "guide_id": book["guide_id"],
        "chapters": len(chapters),
        "counts": dict(sorted(counts.items())),
        "unique_words": words,
        "word_budget": book["maximum_words"],
        "markdown_html_parity": "passed",
        "extracted_pdf_chapters_checked": checked,
        "mapped_pdf_chapters": expected,
        "figures": sum("figure" in record for chapter in chapters for record in chapter["records"]),
        "chapters_with_figures": sum(any("figure" in record for record in chapter["records"]) for chapter in chapters),
    }
    if extracted_words and checked == expected == len(chapters):
        report["source_chapter_extraction_words_approx"] = extracted_words
        report["reduction_percent_approx"] = round(100 * (1 - words / extracted_words), 1)
    return report


def main():
    args = project_arguments(__doc__).parse_args()
    print(json.dumps(validate(args.guide), indent=2))


if __name__ == "__main__":
    main()
