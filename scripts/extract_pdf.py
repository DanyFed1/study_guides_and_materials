"""Extract a page-delimited text file for each mapped PDF chapter with Poppler."""
from pathlib import Path
import subprocess

from guide_project import page_marker, project_arguments, read_book_map, require


def main():
    parser = project_arguments(__doc__)
    parser.add_argument("pdf", type=Path)
    args = parser.parse_args()
    book = read_book_map(args.guide)
    require(all("pdf_pages" in chapter for chapter in book["chapters"]), "Extracting a PDF requires pdf_pages for every chapter")
    extracted = subprocess.check_output(["pdftotext", "-layout", str(args.pdf.resolve()), "-"]).decode("utf-8")
    pages = extracted.split("\f")
    if pages[-1] == "":
        pages.pop()
    require(len(pages) == book["pdf_pages"], f"Expected {book['pdf_pages']} PDF pages, extracted {len(pages)}.")
    directory = args.guide / "workspace/extractions"
    directory.mkdir(parents=True, exist_ok=True)
    empty_pages = []
    for chapter in book["chapters"]:
        first, last = chapter["pdf_pages"]
        blocks = []
        for number in range(first, last + 1):
            body = pages[number - 1]
            if not body.strip():
                empty_pages.append(number)
            blocks.append(f"\n{page_marker(chapter, book['citation_mode'], number)}\n{body}")
        (directory / (chapter["id"] + ".txt")).write_text("".join(blocks), encoding="utf-8")
    print(f"Extracted {len(book['chapters'])} chapters to {directory}")
    if empty_pages:
        print(f"{len(empty_pages)} mapped PDF page(s) contained no text. Check the original pages for scans, figures, or blanks.")


if __name__ == "__main__":
    main()
