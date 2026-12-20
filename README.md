# Technical Knowledge Playbooks

## Open the sample and start studying

**[Open the interactive study guide](output/study_guide.html)** for *The Data Warehouse Toolkit*, second edition. If you’re viewing this README on a repository host, download the HTML and open it in your browser. The file works offline on desktop and mobile.

| I want to… | Open |
| --- | --- |
| Learn a chapter and work through examples | **Study** in the HTML, with sourced diagrams and worked visuals |
| Practice from memory and schedule reviews | **Recall** in the HTML |
| Rehearse technical questions and compare my answers | **Interview** in the HTML |
| Look up a design rule, definition, or failure mode | **Reference** in the HTML |
| Read or edit the structured text | [Canonical Markdown](output/study_guide.md) |

Use **Learning progress** in the chapter panel to resume, export, or import. Progress is local to your browser. Import replaces that guide’s saved progress.

## Make a guide for your own material

Clone or copy this project and open the project folder in a coding assistant. Attach your source or give the assistant its local path. Use this prompt with Codex or any assistant that can read and write the project files.

> Read and follow `skills/technical-study-guide/SKILL.md`. Create a complete Technical Knowledge Playbook from my attached source. Put it in a new guide folder, run the build and validation, and give me links to the HTML and Markdown. Audience: [who will use it]. Emphasize: [what they need to learn or apply].

The [playbook skill](skills/technical-study-guide/SKILL.md) contains the reusable authoring brief. Keep it in the project for portability. For frequent use in Codex, copy or link the whole skill folder to `~/.codex/skills/technical-study-guide` and invoke `$technical-study-guide` from the open project. The assistant analyzes the source and writes the knowledge. The scripts scaffold, extract, build, and validate it. New guides require at least one sourced instructional image per chapter, with more for foundational topics.

### Authoring specifications

The [complete original brief](skills/technical-study-guide/references/original-brief.md) preserves all 19 sections. The [coverage map](skills/technical-study-guide/references/workflow.md#coverage-map) ties each section to implementation guidance and release evidence. Use the [visual sourcing and coverage rules](skills/technical-study-guide/references/visuals.md) alongside the brief and the [browser acceptance checklist](skills/technical-study-guide/references/product-contract.md#browser-acceptance-checklist) before delivering a guide.

A new guide’s reader opens **`guides/<slug>/output/study_guide.html`**. Its Markdown lives beside it. Share the HTML on its own. For the Markdown edition, also share its adjacent `figures/` folder so images render.

### Build manually or revise a guide

Use Python 3.10 or later. Poppler (`pdfinfo` and `pdftotext`) is needed only for PDF inspection and extraction. Node.js 22+ and Chrome are optional for the browser regression suite.

```sh
python3 scripts/new_guide.py my-guide --title "My source title" --pdf /path/to/source.pdf
```

Omit `--pdf` for notes or unpaginated sources. The scaffold uses PDF page references for PDFs and section labels for other sources. Pass `--citation-mode printed` when you want to cite printed page numbers and maintain their PDF mapping.

Fill in `guides/my-guide/workspace/book_map.json` using the [map and Markdown schema](skills/technical-study-guide/references/authoring.md). For PDFs, after mapping the chapters, extract source text locally if useful.

```sh
python3 scripts/extract_pdf.py /path/to/source.pdf --guide guides/my-guide
```

Write the content in `guides/my-guide/output/study_guide.md`, then build and validate.

```sh
python3 scripts/build_guide.py --guide guides/my-guide
python3 scripts/validate_guide.py --guide guides/my-guide
```

Re-run those last two commands after editing the Markdown. Keep the guide and record IDs stable for existing links and progress files. To rebuild the included example, run both commands without `--guide`.

### Project layout

- `app/` contains the shared offline interface.
- `scripts/` contains scaffold, extraction, build, and verification commands.
- `skills/technical-study-guide/` contains the authoring workflow and schema.
- `guides/<slug>/` contains each new guide’s map, working files, and outputs.
- `output/` and `workspace/` at the root hold the included sample and its [quality report](workspace/quality_report.md).

The original PDFs, extracted text and learner progress exports are local files. The repo ignores them and common credential file formats. Review the files you intend to publish for private source text, personal data and image metadata, especially when building a guide from internal material.

Run `python3 scripts/test_projects.py` to check the reusable build. For the sample’s browser checks, launch a disposable Chrome profile outside the repo with `--headless --user-data-dir=/path/to/profile --remote-debugging-address=127.0.0.1 --remote-debugging-port=0 about:blank`, then run `node scripts/test_browser.mjs /path/to/profile /path/to/test-artifacts`. Close that browser when testing finishes. Pass another guide’s HTML as the optional third argument to check branding and progress isolation.
