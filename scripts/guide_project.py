"""Shared paths and source-map validation for guide commands."""
import argparse
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
GUIDE_ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
CHAPTER_ID = r"CH\d{2,}"
CITATION_MODES = ("printed", "pdf", "sections")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def project_arguments(description):
    parser = argparse.ArgumentParser(description=description)
    parser.add_argument("--guide", type=Path, default=ROOT,
                        help="Guide project directory (default: repository's example guide)")
    return parser


def pdf_page_count(path):
    info = subprocess.check_output(["pdfinfo", str(path.resolve())], text=True)
    match = re.search(r"^Pages:\s+(\d+)\s*$", info, re.MULTILINE)
    require(match is not None, f"Could not determine PDF page count for {path}")
    return int(match[1])


def positive_integer(value):
    return type(value) is int and value > 0


def valid_range(value):
    return (isinstance(value, list) and len(value) == 2 and
            all(positive_integer(page) for page in value) and value[0] <= value[1])


def read_book_map(project):
    path = project / "workspace/book_map.json"
    book = json.loads(path.read_text(encoding="utf-8"))
    require(isinstance(book, dict), f"Expected a JSON object in {path}")
    title = book.get("title")
    identifier = book.get("guide_id")
    require(isinstance(title, str) and title.strip(), f"Missing title in {path}")
    require(isinstance(identifier, str) and GUIDE_ID.fullmatch(identifier), f"Invalid guide_id in {path}")
    if "short_title" in book:
        require(isinstance(book["short_title"], str) and book["short_title"].strip(), "Invalid short_title")
    require(isinstance(book.get("authors", []), list) and
            all(isinstance(author, str) and author.strip() for author in book.get("authors", [])), "Invalid authors")
    mode = book.get("citation_mode", "printed")
    require(mode in CITATION_MODES, f"Unknown citation mode in {path}")
    book["citation_mode"] = mode
    chapters = book.get("chapters")
    require(isinstance(chapters, list) and chapters, f"Add at least one source chapter to {path}")
    book.setdefault("maximum_words", len(chapters) * 800)
    require(positive_integer(book["maximum_words"]), "maximum_words must be a positive integer")
    if mode != "sections" or "pdf_pages" in book:
        require(positive_integer(book.get("pdf_pages")), "Set the source's physical PDF page count in pdf_pages")
    identifiers = set()
    for chapter in chapters:
        require(isinstance(chapter, dict), "Each chapter must be a JSON object")
        chapter_id = chapter.get("id")
        require(isinstance(chapter_id, str) and re.fullmatch(CHAPTER_ID, chapter_id), "Invalid chapter ID")
        require(chapter_id not in identifiers, f"Duplicate chapter ID {chapter_id}")
        identifiers.add(chapter_id)
        title = chapter.get("title")
        require(isinstance(title, str) and title.strip(), f"Missing title for {chapter_id}")
        if mode != "sections" or "pdf_pages" in chapter:
            pages = chapter.get("pdf_pages")
            require(valid_range(pages), f"Invalid physical PDF pages for {chapter_id}")
            require(pages[1] <= book.get("pdf_pages", 0), f"PDF pages exceed source length for {chapter_id}")
        if mode == "printed":
            printed = chapter.get("printed_pages")
            require(valid_range(printed), f"Invalid printed pages for {chapter_id}")
            require(printed[1] - printed[0] == pages[1] - pages[0],
                    f"Printed and PDF ranges differ in length for {chapter_id}")
    for chapter in chapters:
        dependencies = chapter.get("dependencies", [])
        require(isinstance(dependencies, list) and
                all(isinstance(dependency, str) and dependency in identifiers and dependency != chapter["id"]
                    for dependency in dependencies), f"Invalid dependencies for {chapter['id']}")
    return book


def page_marker(chapter, mode, page):
    if mode == "printed":
        printed = chapter["printed_pages"][0] + page - chapter["pdf_pages"][0]
        return f"=== Printed p. {printed} | PDF p. {page} ==="
    return f"=== PDF p. {page} ==="
