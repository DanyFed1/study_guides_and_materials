"""Regression checks for independently built guide projects."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from build_guide import build
from guide_project import ROOT
from validate_guide import validate


class GuideProjectsTest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        parent = Path(directory.name)
        subprocess.run(
            [sys.executable, str(ROOT / "scripts/new_guide.py"), "service-reliability",
             "--title", "Reliability <Reference>", "--author", "Fixture Author", "--parent", str(parent)],
            check=True, capture_output=True, text=True,
        )
        self.project = parent / "service-reliability"
        self.map_path = self.project / "workspace/book_map.json"
        self.book = json.loads(self.map_path.read_text(encoding="utf-8"))
        self.book["chapters"] = [{"id": "CH01", "title": "Measuring availability"}]
        reference = (ROOT / "skills/technical-study-guide/references/authoring.md").read_text(encoding="utf-8")
        chapter = reference.split("```markdown\n", 1)[1].split("\n```", 1)[0]
        self.markdown = self.project / "output/study_guide.md"
        self.markdown.write_text(chapter + '''

### CH01-E01 | Encode a successful request
**Priority.** Should know
**Topic.** Measurement
**Source.** Availability § Request-based calculation
**Scenario.** Classify a successful result without executing source material.
**Step 1.** Return a boolean based on the status.
**Code.**
```python
success = 200 <= status < 300
# Treat </script> as literal text.
```
**Transfer.** Compare with CH01-Q01.

![A status in the successful range is counted.](figures/availability.svg)

**Figure caption.** Successful responses feed the numerator.
**Figure source.** Original regression fixture.
''', encoding="utf-8")
        images = self.project / "output/figures"
        images.mkdir()
        (images / "availability.svg").write_text(
            '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="50"><title>Success</title>'
            '<rect x="5" y="5" width="90" height="40" fill="green"/></svg>', encoding="utf-8"
        )

    def write_map(self):
        self.map_path.write_text(json.dumps(self.book), encoding="utf-8")

    def test_section_guide_and_stale_output_detection(self):
        self.write_map()
        result = build(self.project)
        self.assertEqual(result["counts"], {"C": 1, "P": 1, "Q": 1, "E": 1})
        self.assertEqual(result["figures"], 1)
        self.assertEqual(validate(self.project)["guide_id"], "service-reliability")
        page = (self.project / "output/study_guide.html").read_text(encoding="utf-8")
        self.assertIn("<title>Reliability &lt;Reference&gt;", page)
        self.assertIn('"code_language":"python"', page)
        self.assertIn(r"\u003c/script>", page)
        self.assertIn("data:image/svg+xml;base64,", page)
        self.markdown.write_text(self.markdown.read_text().replace("Return a boolean", "Compute a boolean"))
        with self.assertRaisesRegex(ValueError, "Rebuild the guide"):
            validate(self.project)

    def test_figure_coverage_is_required_for_new_guides(self):
        self.write_map()
        self.markdown.write_text(self.markdown.read_text().split("![A status", 1)[0], encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Add an instructional figure to CH01"):
            build(self.project)

    def test_build_rejects_artwork_outside_static_svg_profile(self):
        self.write_map()
        figure = self.project / "output/figures/availability.svg"
        figure.write_text(
            '<svg xmlns="http://www.w3.org/2000/svg"><a><text>Linked diagram</text></a></svg>',
            encoding="utf-8"
        )
        with self.assertRaisesRegex(ValueError, "Unsupported SVG element"):
            build(self.project)

    def test_build_rejects_credential_bearing_citation_url(self):
        self.write_map()
        source = self.markdown.read_text(encoding="utf-8")
        self.markdown.write_text(source + "**Figure URL.** https://example:placeholder@example.invalid/figure\n", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "HTTPS figure source URL without credentials"):
            build(self.project)

    def test_unrelated_pdf_range_and_out_of_bounds_reference(self):
        self.book.update(citation_mode="printed", pdf_pages=12)
        self.book["chapters"][0].update(printed_pages=[3, 5], pdf_pages=[8, 10])
        self.write_map()
        draft = self.markdown.read_text(encoding="utf-8")
        draft = draft.replace("Availability § Request-based calculation", "pp. 3–4").replace("Availability § Aggregation", "p. 5")
        self.markdown.write_text(draft, encoding="utf-8")
        build(self.project)
        self.assertEqual(validate(self.project)["mapped_pdf_chapters"], 1)
        self.markdown.write_text(draft.replace("p. 5", "p. 6"), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Citation outside chapter"):
            build(self.project)


if __name__ == "__main__":
    unittest.main()
