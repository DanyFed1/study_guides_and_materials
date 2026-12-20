"""Validate the canonical Markdown and compile the offline playbook."""
from collections import Counter
from base64 import b64encode
from hashlib import sha256
from html import escape
import json
import re
from urllib.parse import urlsplit
from xml.etree import ElementTree

from guide_project import CHAPTER_ID, ROOT, project_arguments, read_book_map, require

CHAPTER = re.compile(rf"## ({CHAPTER_ID}) \| (.+)")
RECORD = re.compile(rf"### ({CHAPTER_ID}-([CPDEAQ])\d{{2,}}) \| (.+)")
LINK = re.compile(rf"\b{CHAPTER_ID}(?:-[CPDEAQ]\d{{2,}})?\b")
FIELD = re.compile(r"\*\*([^*]+)\.\*\* (.+)")
FIGURE = re.compile(r"!\[([^\]]+)\]\((figures/[a-z0-9][a-z0-9-]*\.(?:svg|png|jpe?g|webp))\)")
FIGURE_FIELDS = {"Figure caption", "Figure source", "Figure URL"}
IMAGE_TYPES = {"svg": "image/svg+xml", "png": "image/png", "jpg": "image/jpeg",
               "jpeg": "image/jpeg", "webp": "image/webp"}
RASTER_SIGNATURES = {"image/png": b"\x89PNG\r\n\x1a\n", "image/jpeg": b"\xff\xd8\xff",
                     "image/webp": b"RIFF"}
SVG_NAMESPACE = "{http://www.w3.org/2000/svg}"
SVG_ELEMENTS = set("""
    svg g defs title desc symbol use switch path rect circle ellipse line polyline polygon
    text tspan textPath marker clipPath mask pattern linearGradient radialGradient stop
""".split())
CODE_FENCE = re.compile(r"```([\w+.#-]*)", re.ASCII)
PAGE_REFERENCE = re.compile(r"(?:pp?\. )?([1-9]\d*)(?:[–-]([1-9]\d*))?")
REQUIRED = {
    "C": {"Knowledge"},
    "P": {"Rule type", "When applicable", "Recommended action", "Rationale", "Exceptions", "Verification"},
    "D": {"Decision", "Trade-off"},
    "E": {"Scenario", "Step 1", "Transfer"},
    "A": {"Failure", "Correction"},
    "Q": {"Type", "Difficulty", "Related", "Prompt", "Answer"},
}
TYPES = {
    "Foundational concepts", "Explain why", "Compare alternatives", "Architecture and design",
    "Debugging and failure diagnosis", "Real-world case studies", "Cross-chapter problem-solving",
}

def valid_figure_url(value):
    if not re.fullmatch(r"https://[^\s<>\x00-\x1f\x7f\"'\\]+", value):
        return False
    try:
        url = urlsplit(value)
        return bool(url.hostname) and url.username is None and url.password is None
    except ValueError:
        return False


def parse(markdown, book, draft=False):
    chapters = []
    identifiers = set()
    chapter = None
    record = None
    words = 0
    code = None
    for number, line in enumerate(markdown.splitlines(), 1):
        if code is not None:
            if line == "```":
                require(code, f"Empty code block at line {number}")
                record["fields"]["Code"] = "\n".join(code)
                words += len(record["fields"]["Code"].split())
                code = None
            else:
                code.append(line)
            continue
        if not line.strip():
            continue
        if record and record["fields"].get("Code", "") is None:
            fence = CODE_FENCE.fullmatch(line)
            require(fence, f"Expected a fenced code block at line {number}")
            record["code_language"] = fence[1].lower() or "text"
            code = []
            continue
        if line == "**Code.**":
            require(record and record["kind"] == "E" and "Code" not in record["fields"], f"Unexpected code field at line {number}")
            record["fields"]["Code"] = None
            continue
        if match := CHAPTER.fullmatch(line):
            identifier, title = match.groups()
            chapter = {"id": identifier, "title": title, "records": []}
            chapters.append(chapter)
            record = None
        elif match := RECORD.fullmatch(line):
            identifier, kind, title = match.groups()
            require(chapter and identifier.startswith(chapter["id"] + "-"), f"Wrong chapter at line {number}")
            record = {"id": identifier, "kind": kind, "title": title, "fields": {}}
            chapter["records"].append(record)
            words += len(title.split())
        elif match := FIELD.fullmatch(line):
            key, value = match.groups()
            if record:
                require(key not in record["fields"], f"Duplicate field at line {number}")
                record["fields"][key] = value
            else:
                require(chapter and key == "Mental model" and "mental" not in chapter, f"Unexpected field at line {number}")
                chapter["mental"] = value
            if key not in {"Priority", "Topic", "Source", "Rule type", "Type", "Difficulty", "Related", "Figure source", "Figure URL"}:
                words += len(value.split())
            continue
        elif match := FIGURE.fullmatch(line):
            require(record is not None and record["kind"] != "Q" and "figure" not in record, f"Unexpected figure at line {number}")
            alt, path = match.groups()
            record["figure"] = {"alt": alt, "path": path}
            words += len(alt.split())
            continue
        elif chapter or line.startswith("##"):
            raise ValueError(f"Unrecognized Markdown at line {number}: {line}")
        else:
            continue
        require(identifier not in identifiers, f"Duplicate ID {identifier}")
        identifiers.add(identifier)

    require(code is None, "Unclosed code fence")
    mapping = book["chapters"]
    mode = book["citation_mode"]
    require(len(chapters) == len(mapping) or draft and len(chapters) == 1, "Incomplete chapters")
    for chapter, source in zip(chapters, mapping):
        identifier = chapter["id"]
        require((identifier, chapter["title"]) == (source["id"], source["title"]), f"Map mismatch {identifier}")
        require(chapter.get("mental") and {r["kind"] for r in chapter["records"]} >= {"C", "P", "Q"}, f"Incomplete {identifier}")
        if book.get("visuals_required"):
            require(any("figure" in record for record in chapter["records"]), f"Add an instructional figure to {identifier}")
        if mode != "sections":
            chapter["pages"] = source["printed_pages"] if mode == "printed" else source["pdf_pages"]
        if "pdf_pages" in source:
            chapter["pdf_pages"] = source["pdf_pages"]
        for record in chapter["records"]:
            fields = record["fields"]
            identifier = record["id"]
            require(REQUIRED[record["kind"]] | {"Priority", "Topic", "Source"} <= fields.keys(), f"Missing fields for {identifier}")
            require(all(isinstance(value, str) and value for value in fields.values()), f"Empty field in {identifier}")
            if "figure" in record:
                require({"Figure caption", "Figure source"} <= fields.keys(), f"Figure needs a caption and source in {identifier}")
                require(record["figure"]["alt"].strip(), f"Figure needs alternative text in {identifier}")
            else:
                require(not FIGURE_FIELDS.intersection(fields), f"Figure metadata without an image in {identifier}")
            if "Figure URL" in fields:
                require(valid_figure_url(fields["Figure URL"]), f"Expected an HTTPS figure source URL without credentials in {identifier}")
            if "Diagram" in fields:
                require(len(fields["Diagram"].split(" → ")) == 3, f"Invalid diagram in {identifier}")
            if "Matrix" in fields:
                rows = fields["Matrix"].split(" | ")
                require(record["kind"] == "E" and len(rows) >= 2 and
                        all(len(row.split(" = ")) == 2 for row in rows), f"Invalid bus matrix in {identifier}")
            require(fields["Priority"] in {"Must know", "Should know", "Nice to know"}, f"Invalid priority {identifier}")
            if mode != "sections":
                for reference in re.split(r",\s*", fields["Source"]):
                    match = PAGE_REFERENCE.fullmatch(reference)
                    require(match, f"Invalid page citation for {identifier}: {reference}")
                    first, last = int(match[1]), int(match[2] or match[1])
                    require(chapter["pages"][0] <= first <= last <= chapter["pages"][1], f"Citation outside chapter {identifier}")
            if record["kind"] == "Q":
                require(fields["Type"] in TYPES and fields["Difficulty"] in {"Foundational", "Intermediate", "Advanced"}, f"Invalid assessment tags {identifier}")
                require(all(key in fields for key in ("Expected reasoning", "Common mistakes")) or fields["Difficulty"] == "Foundational", f"Missing assessment criteria {identifier}")
            for key, value in fields.items():
                if key == "Code":
                    continue
                for related in LINK.findall(value):
                    require(related in identifiers or draft, f"Unknown {related} in {identifier} {key}")
            if record["kind"] == "Q":
                require(all(link in identifiers or draft for link in fields["Related"].split(", ")), f"Invalid related links in {identifier}")
    require(words <= book["maximum_words"], "Word budget exceeded")
    return chapters, words

def embedded_data(chapters, book):
    metadata = {key: book[key] for key in ("guide_id", "title", "authors", "edition", "copyright_year", "citation_mode")
                if key in book}
    return {"chapters": chapters, **metadata}


def validate_svg(payload, path):
    """Keep vector assets inert when shared or opened separately from the HTML."""
    try:
        document = payload.decode("utf-8-sig")
        # Permit a normal XML declaration. Reject other processing instructions and DTDs.
        document = re.sub(r"^<\?xml\s+[^?]*\?>", "", document, count=1)
        require(not re.search(r"<\?|<!DOCTYPE\b|<!ENTITY\b", document, re.IGNORECASE),
                f"SVG uses a processing instruction or document declaration: {path}")
        root = ElementTree.fromstring(document)
    except (UnicodeError, ElementTree.ParseError) as error:
        raise ValueError(f"Invalid SVG: {path}") from error
    require(root.tag == SVG_NAMESPACE + "svg", f"Expected an SVG document: {path}")
    for element in root.iter():
        require(element.tag.startswith(SVG_NAMESPACE) and element.tag.removeprefix(SVG_NAMESPACE) in SVG_ELEMENTS,
                f"Unsupported SVG element in {path}. Export a static SVG or raster image.")
        for attribute, value in element.attrib.items():
            name = attribute.rsplit("}", 1)[-1].lower()
            require(not name.startswith("on") and name != "style" and attribute != "{http://www.w3.org/XML/1998/namespace}base",
                    f"Unsupported SVG attribute in {path}. Export a static SVG or raster image.")
            if name == "href":
                require(re.fullmatch(r"#[a-zA-Z0-9_.:-]+", value), f"SVG references external content: {path}")
            remainder = re.sub(r"url\(\s*#[a-zA-Z0-9_.:-]+\s*\)", "", value, flags=re.IGNORECASE)
            require(not re.search(r"url\s*\(|\\|/\*", remainder, re.IGNORECASE),
                    f"Unsupported SVG resource reference in {path}")


def figure_assets(chapters, project):
    paths = {record["figure"]["path"] for chapter in chapters for record in chapter["records"] if "figure" in record}
    if not paths:
        return {}
    directory = project.resolve() / "output/figures"
    require(directory.resolve() == directory, "Output figure directory must not redirect outside its path")
    assets = {}
    for path in sorted(paths):
        source = directory / path.rsplit("/", 1)[1]
        require(not source.is_symlink() and source.is_file(), f"Missing or misplaced figure {path}")
        require(0 < source.stat().st_size <= 5_000_000, f"Figure {path} is empty or over 5 MB. Optimize the image before embedding.")
        payload = source.read_bytes()
        media_type = IMAGE_TYPES[path.rsplit(".", 1)[1]]
        if media_type == "image/svg+xml":
            validate_svg(payload, path)
        else:
            require(payload.startswith(RASTER_SIGNATURES[media_type]) and
                    (media_type != "image/webp" or payload[8:12] == b"WEBP"),
                    f"Figure bytes do not match the indicated image format: {path}")
        assets[path] = "data:" + media_type + ";base64," + b64encode(payload).decode("ascii")
    return assets


def csp_hash(value):
    return "'sha256-" + b64encode(sha256(value.encode("utf-8")).digest()).decode("ascii") + "'"


def compile_html(chapters, book, project):
    data = embedded_data(chapters, book)
    if images := figure_assets(chapters, project):
        data["figures"] = images
    safe_json = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    page = (ROOT / "app/index.html").read_text(encoding="utf-8")
    assets = {
        "STYLE": (ROOT / "app/styles.css").read_text(encoding="utf-8"),
        "APP": (ROOT / "app/application.js").read_text(encoding="utf-8"),
        "DATA": safe_json,
        "TITLE": escape(book["title"]),
        "BRAND": escape(book.get("short_title", book["title"])),
        "FIRST": chapters[0]["id"],
    }
    assets["CSP"] = (f"default-src 'none'; script-src {csp_hash(assets['APP'])}; "
                     f"style-src {csp_hash(assets['STYLE'])}; img-src data:; "
                     "connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'")
    return re.sub(r"<!--(CSP|STYLE|DATA|APP|TITLE|BRAND|FIRST)-->", lambda match: assets[match[1]], page)


def build(project, draft=False):
    book = read_book_map(project)
    markdown = (project / "output/study_guide.md").read_text(encoding="utf-8")
    chapters, words = parse(markdown, book, draft)
    (project / "output/study_guide.html").write_text(compile_html(chapters, book, project), encoding="utf-8")
    counts = Counter(record["kind"] for chapter in chapters for record in chapter["records"])
    figures = sum("figure" in record for chapter in chapters for record in chapter["records"])
    return {"chapters": len(chapters), "unique_words": words, "counts": counts, "figures": figures}


def main():
    parser = project_arguments(__doc__)
    parser.add_argument("--draft", action="store_true", help="Build just the first chapter for a prototype")
    args = parser.parse_args()
    print(json.dumps(build(args.guide, args.draft), indent=2))

if __name__ == "__main__":
    main()
