"""Scaffold a separate guide with local source metadata and an empty canonical draft."""
import argparse
import json
import subprocess
from pathlib import Path

from guide_project import CITATION_MODES, GUIDE_ID, ROOT, pdf_page_count

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("slug", help="Unique, lowercase name for this guide")
parser.add_argument("--title", required=True, help="Source title")
parser.add_argument("--author", action="append", default=[], help="Source author (repeatable)")
parser.add_argument("--pdf", type=Path, help="Read the physical page count with Poppler; keep the PDF at its current path")
parser.add_argument("--citation-mode", choices=CITATION_MODES,
                    help="Defaults to pdf with --pdf or sections without a PDF")
parser.add_argument("--parent", type=Path, default=ROOT / "guides", help="Parent directory for the new guide")
args = parser.parse_args()
if not GUIDE_ID.fullmatch(args.slug) or args.slug == "warehouse-toolkit":
    parser.error("Use a unique lowercase slug with hyphen separators. warehouse-toolkit belongs to the included example.")
if not args.title.strip() or "\n" in args.title or "\r" in args.title:
    parser.error("Use a nonempty, single-line title.")
project = args.parent / args.slug
if project.exists():
    parser.error(f"{project} already exists. Choose a new slug or continue in that guide.")
mode = args.citation_mode or ("pdf" if args.pdf else "sections")
book = {"guide_id": args.slug, "title": args.title, "authors": args.author,
        "citation_mode": mode, "visuals_required": True, "chapters": []}
if args.pdf:
    try:
        book["pdf_pages"] = pdf_page_count(args.pdf)
    except (OSError, ValueError) as error:
        parser.exit(1, f"{error}\n")
    except subprocess.CalledProcessError:
        parser.exit(1, f"Poppler could not read {args.pdf}\n")

project.mkdir(parents=True, exist_ok=False)
(project / "workspace").mkdir()
(project / "output").mkdir()
(project / "workspace/book_map.json").write_text(json.dumps(book, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
progress = {"chapters": {}, "completed_chapters": [], "remaining_chapters": [],
            "application_build": "pending", "outstanding_issues": ["Map the source and author the guide."]}
(project / "workspace/progress.json").write_text(json.dumps(progress, indent=2) + "\n", encoding="utf-8")
(project / "output/study_guide.md").write_text(f"# {args.title} — Technical Knowledge Playbook\n", encoding="utf-8")
print(project.resolve())
