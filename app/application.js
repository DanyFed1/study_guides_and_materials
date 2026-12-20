"use strict";

const book = JSON.parse(document.querySelector("#knowledge").textContent);
const chapters = new Map(book.chapters.map(chapter => [chapter.id, chapter]));
const records = new Map(book.chapters.flatMap(chapter => chapter.records.map(record => [record.id, record])));
const questions = [...records.values()].filter(record => record.kind === "Q");
const modes = {study: "Study", recall: "Recall", interview: "Interview", reference: "Reference"};
const labels = {C: "Core knowledge", P: "Engineering principles", D: "Decision frameworks", E: "Worked examples", A: "Failure modes", Q: "Active recall"};
const $ = selector => document.querySelector(selector);
const main = $("#main");
const storageKey = `${book.guide_id}-playbook-v1`;
const defaults = () => ({version: 1, guideId: book.guide_id, completed: [], bookmarks: [], reviews: {}, resume: book.chapters[0].id, theme: "light"});
const validDate = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const isCount = value => Number.isSafeInteger(value) && value >= 0;
const gradings = ["Again", "Hard", "Good"];

function validateState(candidate) {
  if (!isObject(candidate) || candidate.version !== 1 || !Array.isArray(candidate.completed) ||
      !Array.isArray(candidate.bookmarks) || !isObject(candidate.reviews) ||
      !chapters.has(candidate.resume) || !["light", "dark"].includes(candidate.theme)) {
    throw new Error("Unrecognized progress file.");
  }
  const legacyExample = !Object.hasOwn(candidate, "guideId") && book.guide_id === "warehouse-toolkit";
  if (candidate.guideId !== book.guide_id && !legacyExample) throw new Error("This progress file belongs to another guide.");
  if (candidate.completed.some(id => !chapters.has(id)) ||
      candidate.bookmarks.some(id => records.get(id)?.kind !== "C")) {
    throw new Error("This progress file contains unknown entries.");
  }
  const reviews = {};
  for (const [id, review] of Object.entries(candidate.reviews)) {
    if (records.get(id)?.kind !== "Q" || !isObject(review) || !validDate(review.due) ||
        !gradings.includes(review.rating) || !isCount(review.level) || review.level > 4 ||
        !gradings.every(rating => isCount(review[rating])) || !review[review.rating] ||
        !Number.isSafeInteger(gradings.reduce((total, rating) => total + review[rating], 0))) {
      throw new Error("The progress file contains an invalid review.");
    }
    const {due, rating, level, Again, Hard, Good} = review;
    reviews[id] = {due, rating, level, Again, Hard, Good};
  }
  return {...defaults(), completed: [...new Set(candidate.completed)], bookmarks: [...new Set(candidate.bookmarks)],
    resume: candidate.resume, theme: candidate.theme, reviews};
}

let state = defaults();
let storageAvailable = true;
let loadNotice = "";
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) {
    try { state = validateState(JSON.parse(saved)); }
    catch { loadNotice = "Stored progress could not be read. A fresh session is open."; }
  }
  localStorage.setItem(storageKey, JSON.stringify(state));
} catch { storageAvailable = false; }

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageAvailable = true;
  } catch { storageAvailable = false; }
  overview();
}

function dateKey(date = new Date()) {
  const pad = value => String(value).padStart(2, "0");
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
}

const intervals = [1, 3, 7, 14, 30];
function schedule(previous, rating, today = new Date()) {
  const review = {...(previous || {level: 0, Again: 0, Hard: 0, Good: 0})};
  const interval = rating === "Good" ? intervals[review.level] : rating === "Hard" ? 1 : 0;
  review.level = rating === "Good" ? Math.min(4, review.level + 1) : rating === "Hard" ? Math.max(0, review.level - 1) : 0;
  review[rating] += 1;
  review.rating = rating;
  const due = new Date(today);
  due.setDate(due.getDate() + interval);
  review.due = dateKey(due);
  return review;
}

const due = (id, today = dateKey()) => !state.reviews[id] || state.reviews[id].due <= today;
const difficult = id => state.reviews[id]?.rating === "Hard" || (state.reviews[id]?.Again || 0) > 1 || state.reviews[id]?.rating === "Again";
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[char]);
const studyLink = id => "#study/" + id;
const chapterOf = id => id.split("-")[0];
const formatText = value => escapeHTML(value).replace(/\bCH\d{2,}(?:-[CPDEAQ]\d{2,})?\b/g, id =>
  records.has(id) || chapters.has(id) ? `<a href="${studyLink(id)}">${id}</a>` : id);

function overview() {
  const entries = Object.values(state.reviews);
  const totals = gradings.map(rating => `${entries.reduce((sum, item) => sum + item[rating], 0)} ${rating.toLowerCase()}`).join(" · ");
  $("#overview").innerHTML = `<p class="small">${state.completed.length} / ${chapters.size} chapters complete<br>${questions.filter(question => due(question.id)).length} due or new · ${entries.length} attempted<br>${totals}</p><p><a href="${studyLink(state.resume)}">Resume studying</a></p>`;
  $("#storage-note").textContent = storageAvailable ? "Progress is local to this browser. Export a file to use it elsewhere." : "Browser storage is unavailable. Export progress before closing.";
}

const filters = {
  recall: {chapter: "all", queue: "due"},
  interview: {chapter: "all", topic: "all", type: "all", difficulty: "all"},
  reference: {topic: "all", kind: "all", text: ""},
};
const drafts = new Map();
let reviewed = new Set();
let selectedQuestion = "";
let revealed = false;
let reviewStatus = "";
let current = {mode: "study", id: book.chapters[0].id};

function route() {
  if (location.hash === "#main") return;
  const [mode, id, subsection] = location.hash.slice(1).split("/");
  const activeMode = Object.hasOwn(modes, mode) ? mode : "study";
  const activeId = records.has(id) || chapters.has(id) ? id : activeMode === "study" ? state.resume : "";
  current = {mode: activeMode, id: activeId};
  if (activeMode === "study") {
    state.resume = chapterOf(activeId);
    save();
  }
  if (activeMode === "recall") {
    selectedQuestion = records.get(activeId)?.kind === "Q" ? activeId : "";
    revealed = false;
    reviewed = new Set();
    reviewStatus = "";
  }
  openRail(false);
  render();
  if (activeId && records.has(activeId)) {
    const figureTarget = activeMode === "study" && subsection === "figure" && document.getElementById(activeId + "-figure");
    const target = figureTarget || document.getElementById(activeId);
    if (target) {
      target.scrollIntoView({block: "start"});
      target.focus({preventScroll: true});
      return;
    }
  }
  window.scrollTo(0, 0);
  main.focus({preventScroll: true});
}

function navigation() {
  $("#modes").innerHTML = Object.entries(modes).map(([mode, label]) => {
    const href = mode === "study" ? studyLink(state.resume) : "#" + mode;
    return `<a href="${href}" ${current.mode === mode ? 'aria-current="page"' : ""}>${label}</a>`;
  }).join("");
  $("#chapters").innerHTML = book.chapters.map(chapter => `<a class="nav-link" href="${studyLink(chapter.id)}"
    ${current.mode === "study" && chapter.id === chapterOf(current.id) ? 'aria-current="page"' : ""}>
    <small>${chapter.id.slice(2)}${state.completed.includes(chapter.id) ? " ✓" : ""}</small><span>${escapeHTML(chapter.title)}</span></a>`).join("");
}

function render() {
  navigation();
  overview();
  const views = {study: study, recall, interview, reference};
  views[current.mode]();
}

function metadata(record) {
  const {Source, Priority, Topic} = record.fields;
  return `<p class="meta">${record.id} · ${escapeHTML(Topic)} · ${escapeHTML(Priority)} · ${escapeHTML(Source)}</p>`;
}

function definitions(fields, keys) {
  if (!keys.length) return "";
  return `<dl>${keys.map(key => `<dt>${escapeHTML(key)}</dt><dd>${formatText(fields[key])}</dd>`).join("")}</dl>`;
}

function diagram(id, value) {
  const [left, middle, right] = value.split(" → ");
  return `<figure class="figure"><svg viewBox="0 0 540 82" role="img" aria-labelledby="${id}-caption">
    <g fill="var(--paper)" stroke="var(--line)"><rect x="2" y="12" width="154" height="56" rx="8"/><rect x="193" y="12" width="154" height="56" rx="8"/><rect x="384" y="12" width="154" height="56" rx="8"/></g>
    <g fill="currentColor" text-anchor="middle" font-family="system-ui" font-size="17"><text x="79" y="46">${escapeHTML(left)}</text><text x="270" y="46">${escapeHTML(middle)}</text><text x="461" y="46">${escapeHTML(right)}</text><text x="174" y="46">→</text><text x="365" y="46">→</text></g>
    </svg><figcaption id="${id}-caption">${escapeHTML(value)}</figcaption></figure>`;
}

function visual(record) {
  const {alt, path} = record.figure;
  const caption = record.fields["Figure caption"];
  const source = record.fields["Figure source"];
  const url = record.fields["Figure URL"];
  return `<figure class="study-figure" id="${record.id}-figure" tabindex="-1">
    <img src="${book.figures[path]}" alt="${escapeHTML(alt)}" decoding="async">
    <figcaption><p>${formatText(caption)}</p>
      <p class="figure-source">${escapeHTML(source)}${url ? ` <a href="${escapeHTML(url)}" rel="noreferrer">Source figure</a>` : ""}</p>
    </figcaption>
    <button type="button" class="figure-expand" data-enlarge-figure="${record.id}" aria-haspopup="dialog">Enlarge figure</button>
  </figure>`;
}

function matrixRows(value) {
  return value.split(" | ").map(row => {
    const [process, dimensions] = row.split(" = ");
    return {process, dimensions: dimensions.split(", ")};
  });
}

function busMatrix(id, value) {
  const rows = matrixRows(value);
  const dimensions = [...new Set(rows.flatMap(row => row.dimensions))];
  const choices = rows.map((row, index) => [String(index), row.process]);
  return `<div class="matrix" data-matrix="${id}">
    <div class="table-wrap" tabindex="0" role="region" aria-label="Business process and dimension matrix">
      <table><caption>Business processes and dimensions</caption><thead><tr><th scope="col">Process</th>
      ${dimensions.map(dimension => `<th scope="col">${escapeHTML(dimension)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(row => `<tr><th scope="row">${escapeHTML(row.process)}</th>
      ${dimensions.map(dimension => `<td>${row.dimensions.includes(dimension) ? "Yes" : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table>
    </div>
    <div class="filters matrix-filters">${options("matrix-left", "Compare process", choices, "0")}
    ${options("matrix-right", "With process", choices, "1")}</div>
    <p class="small" role="status">Shared dimensions · ${escapeHTML(sharedDimensions(rows, 0, 1))}</p></div>`;
}

function sharedDimensions(rows, left, right) {
  if (left === right) return "Choose two different processes.";
  return rows[left].dimensions.filter(dimension => rows[right].dimensions.includes(dimension)).join(", ") || "None";
}

function codeBlock(record) {
  const escaped = escapeHTML(record.fields.Code);
  const text = record.code_language === "sql" ?
    escaped.replace(/\b(SELECT|FROM|AS|WHERE|NOT|EXISTS|AND)\b/gi, '<span class="sql-keyword">$1</span>') : escaped;
  return `<pre tabindex="0"><code>${text}</code></pre>`;
}

function answers(record) {
  const fields = record.fields;
  return `<p>${formatText(fields.Answer)}</p>${definitions(fields, ["Expected reasoning", "Common mistakes"].filter(key => fields[key]))}
    <p class="small">Related ${formatText(fields.Related)}</p>`;
}

function questionCard(record, isInterview = false) {
  const fields = record.fields;
  return `<article id="${record.id}" class="card" tabindex="-1">
    <h3>${escapeHTML(record.title)}</h3>${metadata(record)}
    ${isInterview ? `<p class="small muted">${escapeHTML(fields.Type)} · ${escapeHTML(fields.Difficulty)}</p>` : ""}
    <p>${formatText(fields.Prompt)}</p>
    ${isInterview ? `<label class="notes">Your answer<textarea data-draft="${record.id}" rows="3">${escapeHTML(drafts.get(record.id) || "")}</textarea></label>` : ""}
    <details><summary>Reveal model answer</summary><div class="answer">${answers(record)}</div></details>
    <p class="small"><a href="${isInterview ? studyLink(record.id) : "#recall/" + record.id}">${isInterview ? "View in Study" : "Practice in Recall"}</a></p>
  </article>`;
}

function card(record, isReference = false) {
  const fields = record.fields;
  const keys = Object.keys(fields).filter(key => !["Topic", "Priority", "Source", "Diagram", "Matrix", "Code",
    "Figure caption", "Figure source", "Figure URL"].includes(key));
  let content = definitions(fields, keys);
  if (record.kind === "C") content = `<p>${formatText(fields.Knowledge)}</p>`;
  if (record.kind === "E") {
    const steps = keys.filter(key => key.startsWith("Step "));
    content = `<p>${formatText(fields.Scenario)}</p>${fields.Matrix ? busMatrix(record.id, fields.Matrix) : ""}
      ${steps.map((key, index) => `<details><summary>Reveal ${escapeHTML(key.toLowerCase())}</summary><p>${formatText(fields[key])}</p>
        ${fields.Code && index === steps.length - 1 ? codeBlock(record) : ""}</details>`).join("")}
      <p class="small">${formatText(fields.Transfer)}</p>`;
  }
  let actions = "";
  if (record.kind === "C") {
    const marked = state.bookmarks.includes(record.id);
    actions += `<button data-bookmark="${record.id}" aria-pressed="${marked}">${marked ? "Bookmarked" : "Bookmark"}</button>`;
  }
  if (isReference || record.kind === "P" || record.kind === "E") actions += `<button data-copy="${record.id}">Copy text</button>`;
  if (fields.Code) actions += `<button data-copy-code="${record.id}">${record.code_language === "sql" ? "Copy SQL" : "Copy code"}</button>`;
  if (isReference) actions += `<a href="${studyLink(record.id)}">View in Study</a>`;
  const practice = current.mode === "study" && record.kind !== "E"
    ? questions.filter(question => chapterOf(question.id) === chapterOf(record.id) &&
      question.fields.Related.split(", ").includes(record.id)) : [];
  return `<article id="${record.id}" class="card" data-kind="${record.kind}" tabindex="-1">
    <h3>${escapeHTML(record.title)}</h3>${metadata(record)}${content}
    ${!isReference && record.figure ? visual(record) : ""}
    ${!isReference && fields.Diagram ? diagram(record.id, fields.Diagram) : ""}
    ${actions ? `<div class="row card-actions">${actions}</div>` : ""}
    ${practice.length ? `<p class="small practice-links">Practice · ${practice.map(question =>
      `<a href="${studyLink(question.id)}">${escapeHTML(question.title)}</a>`).join(" · ")}</p>` : ""}
  </article>`;
}

function study() {
  const chapter = chapters.get(chapterOf(current.id)) || chapters.get(state.resume);
  const index = book.chapters.indexOf(chapter);
  const checked = state.completed.includes(chapter.id);
  const pageInfo = chapter.pages ? ` · ${book.citation_mode === "printed" ? "PRINTED" : "PDF"} PP. ${chapter.pages.join("–")}` : "";
  const edition = typeof book.edition === "number" ? `Edition ${book.edition}` : book.edition;
  const source = [(book.authors || []).join(", "), edition, book.copyright_year,
    chapter.pdf_pages && book.citation_mode !== "pdf" ? `PDF pp. ${chapter.pdf_pages.join("–")}` : ""].filter(Boolean).join(" · ");
  const figures = chapter.records.filter(record => record.figure);
  const firstFigure = figures[0];
  main.innerHTML = `<header class="chapter-head"><p class="eyebrow">CHAPTER ${chapter.id.slice(2)}${pageInfo}</p>
    <h1>${escapeHTML(chapter.title)}</h1><p class="lead">${formatText(chapter.mental)}</p>
    ${source ? `<p class="muted small">${escapeHTML(source)}</p>` : ""}
    <div class="row"><button id="complete" aria-pressed="${checked}">${checked ? "Chapter complete" : "Mark chapter complete"}</button>
    <a class="small" href="#recall/${chapter.records.find(record => record.kind === "Q").id}">Practice this chapter</a>
    ${firstFigure ? `<a class="small" href="${studyLink(firstFigure.id)}/figure">Jump to ${figures.length === 1 ? "figure" : "first figure"}</a>` : ""}</div></header>
    ${Object.entries(labels).map(([kind, label]) => {
      const group = chapter.records.filter(record => record.kind === kind);
      return group.length ? `<section><h2>${label}</h2>${group.map(record => kind === "Q" ? questionCard(record) : card(record)).join("")}</section>` : "";
    }).join("")}
    <nav class="next" aria-label="Adjacent chapters"><span>${index ? `<a href="${studyLink(book.chapters[index - 1].id)}">← ${escapeHTML(book.chapters[index - 1].title)}</a>` : ""}</span>
    ${index + 1 < book.chapters.length ? `<a href="${studyLink(book.chapters[index + 1].id)}">${escapeHTML(book.chapters[index + 1].title)} →</a>` : ""}</nav>`;
  $("#complete").onclick = event => {
    toggleItem(state.completed, chapter.id);
    const complete = state.completed.includes(chapter.id);
    event.target.setAttribute("aria-pressed", complete);
    event.target.textContent = complete ? "Chapter complete" : "Mark chapter complete";
    save();
    navigation();
  };
}

function options(name, label, values, active, allLabel) {
  const entries = allLabel ? [["all", allLabel], ...values] : values;
  return `<label>${label}<select data-filter="${name}">${entries.map(([value, title]) =>
    `<option value="${escapeHTML(value)}" ${value === active ? "selected" : ""}>${escapeHTML(title)}</option>`).join("")}</select></label>`;
}
const chapterOptions = () => book.chapters.map(chapter => [chapter.id, chapter.title]);
const valuesOf = (items, field) => [...new Set(items.map(item => item.fields[field]))].sort().map(value => [value, value]);
const matchChapter = (record, selected) => selected === "all" || chapterOf(record.id) === selected;
const matches = (record, field, selected) => selected === "all" || record.fields[field] === selected;

function recall() {
  const settings = filters.recall;
  if (current.id && chapters.has(chapterOf(current.id)) && selectedQuestion === current.id) {
    settings.chapter = chapterOf(current.id);
  }
  const available = questions.filter(question => matchChapter(question, settings.chapter))
    .filter(question => settings.queue === "all" || (settings.queue === "due" ? due(question.id) : difficult(question.id)))
    .sort((a, b) => {
      const score = id => (due(id) ? 4 : 0) + (difficult(id) ? 2 : 0);
      return score(b.id) - score(a.id) || (state.reviews[b.id]?.Again || 0) - (state.reviews[a.id]?.Again || 0);
    });
  const queue = available.filter(question => !reviewed.has(question.id));
  const direct = records.get(selectedQuestion);
  const question = direct || queue[0];
  const remaining = queue.length + Number(Boolean(direct) && !queue.includes(direct));
  if (question) selectedQuestion = question.id;
  main.innerHTML = `<h1>Recall</h1><p class="lead">Answer from memory, then reveal and rate your recall.</p>
    <div class="filters">${options("chapter", "Chapter", chapterOptions(), settings.chapter, "All chapters")}
    ${options("queue", "Review queue", [["due", "Due today and new"], ["difficult", "Difficult"], ["all", "All questions"]], settings.queue)}</div>
    <p id="review-status" role="status">${escapeHTML(reviewStatus)}</p>
    ${question ? `<article id="${question.id}" class="card" tabindex="-1"><h2>${escapeHTML(question.title)}</h2>${metadata(question)}
      <p class="small muted">${state.reviews[question.id] ? "Scheduled " + state.reviews[question.id].due : "New question"} · ${remaining} remaining in queue</p>
      <p>${formatText(question.fields.Prompt)}</p>
      <div id="recall-answer" ${revealed ? "" : "hidden"} class="answer">${answers(question)}</div>
      <div class="row grades"><button class="primary" id="reveal" aria-controls="recall-answer" aria-expanded="${revealed}">${revealed ? "Hide answer" : "Reveal answer"}</button>
      ${gradings.map((rating, index) => `<button data-grade="${rating}" ${revealed ? "" : "disabled"}>${index + 1} · ${rating}</button>`).join("")}</div></article>`
      : `<p>No questions remain in this session.</p><button id="restart">Start another session</button>`}
    <details><summary>How scheduling works</summary><p>Good advances through 1, 3, 7, 14 and 30 days. Hard schedules tomorrow and moves back one step. Again resets the sequence and makes the question due today. A card appears once per session. Dates use your device’s local calendar.</p>
    <p>With the review card focused, R reveals the answer. Use 1 for Again, 2 for Hard and 3 for Good after revealing it. Tab and Enter work for every control.</p></details>`;
  if (question) {
    $("#reveal").onclick = () => {
      revealed = !revealed;
      $("#recall-answer").hidden = !revealed;
      $("#reveal").textContent = revealed ? "Hide answer" : "Reveal answer";
      $("#reveal").setAttribute("aria-expanded", revealed);
      main.querySelectorAll("[data-grade]").forEach(button => { button.disabled = !revealed; });
    };
  } else {
    $("#restart").onclick = () => { reviewed = new Set(); reviewStatus = ""; recall(); };
  }
}

function grade(rating) {
  if (!revealed || !selectedQuestion) return;
  const previous = state.reviews[selectedQuestion];
  const next = schedule(previous, rating);
  state.reviews[selectedQuestion] = next;
  reviewed.add(selectedQuestion);
  reviewStatus = `${rating} recorded. Next review ${next.due}.`;
  selectedQuestion = "";
  revealed = false;
  save();
  recall();
  (main.querySelector(".card") || $("#restart")).focus({preventScroll: true});
}

function interview() {
  const settings = filters.interview;
  main.innerHTML = `<h1>Interview</h1><p class="lead">Practice explaining the design and defending its trade-offs.</p>
    <div class="filters">${options("chapter", "Chapter", chapterOptions(), settings.chapter, "All chapters")}
    ${options("topic", "Topic", valuesOf(questions, "Topic"), settings.topic, "All topics")}
    ${options("type", "Question type", valuesOf(questions, "Type"), settings.type, "All types")}
    ${options("difficulty", "Difficulty", ["Foundational", "Intermediate", "Advanced"].map(value => [value, value]), settings.difficulty, "All difficulties")}</div>
    <div id="collection"></div>`;
  interviewResults();
}

function interviewResults() {
  const settings = filters.interview;
  const found = questions.filter(record => matchChapter(record, settings.chapter) && matches(record, "Topic", settings.topic) &&
    matches(record, "Type", settings.type) && matches(record, "Difficulty", settings.difficulty));
  $("#collection").innerHTML = `<p class="small muted" role="status">${found.length} questions</p>${found.map(record => questionCard(record, true)).join("")}`;
}

const referenceRecords = [...records.values()].filter(record => ["C", "P", "D", "A"].includes(record.kind));
function reference() {
  const settings = filters.reference;
  main.innerHTML = `<h1>Reference</h1><p class="lead">Look up definitions, design decisions and checks for implementation.</p>
    <div class="filters"><label>Filter by text<input type="search" id="reference-search" value="${escapeHTML(settings.text)}"></label>
    ${options("topic", "Topic", valuesOf(referenceRecords, "Topic"), settings.topic, "All topics")}
    ${options("kind", "Record type", [...Object.entries(labels).filter(([kind]) => ["C", "P", "D", "A"].includes(kind)), ["bookmarks", "Bookmarks"]], settings.kind, "All types")}</div>
    <div id="collection"></div>`;
  referenceResults();
}

function terms(query) {
  return query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
}
function searchable(record) {
  return [record.id, record.title, chapters.get(chapterOf(record.id)).title, ...Object.values(record.fields)].join(" ").toLocaleLowerCase();
}
function referenceResults() {
  const settings = filters.reference;
  const parts = terms(settings.text);
  const found = referenceRecords.filter(record => matches(record, "Topic", settings.topic) &&
    (settings.kind === "all" || record.kind === settings.kind || settings.kind === "bookmarks" && state.bookmarks.includes(record.id)) &&
    parts.every(part => searchable(record).includes(part)));
  $("#collection").innerHTML = `<p class="small muted" role="status">${found.length} records</p>${found.map(record => card(record, true)).join("")}`;
}

function toggleItem(items, id) {
  const index = items.indexOf(id);
  if (index >= 0) items.splice(index, 1);
  else items.push(id);
}

async function copyRecord(button, id, onlyCode = false) {
  const record = records.get(id);
  const text = onlyCode ? record.fields.Code :
    [record.title, ...Object.entries(record.fields).map(([key, value]) => `${key} — ${value}`)].join("\n");
  const label = button.textContent;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
    setTimeout(() => { button.textContent = label; }, 1200);
  } catch {
    const copy = document.createElement("textarea");
    copy.value = text;
    copy.readOnly = true;
    copy.setAttribute("aria-label", "Select and copy record text");
    button.after(copy);
    copy.focus();
    copy.select();
    button.textContent = "Text selected";
    copy.addEventListener("blur", () => { copy.remove(); button.textContent = label; }, {once: true});
  }
}

main.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const {bookmark, copy, copyCode, grade: rating, enlargeFigure} = button.dataset;
  if (enlargeFigure) {
    const record = records.get(enlargeFigure);
    const dialog = $("#figure-dialog");
    const image = dialog.querySelector("img");
    dialog.querySelector("h2").textContent = record.title;
    image.src = book.figures[record.figure.path];
    image.alt = record.figure.alt;
    dialog.showModal();
  }
  if (bookmark) {
    toggleItem(state.bookmarks, bookmark);
    const marked = state.bookmarks.includes(bookmark);
    button.textContent = marked ? "Bookmarked" : "Bookmark";
    button.setAttribute("aria-pressed", marked);
    save();
    if (current.mode === "reference" && filters.reference.kind === "bookmarks" && !marked) {
      referenceResults();
      main.querySelector('[data-filter="kind"]').focus();
    }
  }
  if (copy) copyRecord(button, copy);
  if (copyCode) copyRecord(button, copyCode, true);
  if (rating) grade(rating);
});

main.addEventListener("change", event => {
  const key = event.target.dataset.filter;
  if (!key) return;
  const matrix = event.target.closest("[data-matrix]");
  if (matrix) {
    const rows = matrixRows(records.get(matrix.dataset.matrix).fields.Matrix);
    const left = Number(matrix.querySelector('[data-filter="matrix-left"]').value);
    const right = Number(matrix.querySelector('[data-filter="matrix-right"]').value);
    matrix.querySelector('[role="status"]').textContent = "Shared dimensions · " + sharedDimensions(rows, left, right);
    return;
  }
  filters[current.mode][key] = event.target.value;
  if (current.mode === "recall") {
    selectedQuestion = "";
    reviewed = new Set();
    revealed = false;
    reviewStatus = "";
    recall();
    main.querySelector(`[data-filter="${key}"]`).focus();
  } else if (current.mode === "interview") interviewResults();
  else referenceResults();
});
main.addEventListener("input", event => {
  if (event.target.dataset.draft) drafts.set(event.target.dataset.draft, event.target.value);
  if (event.target.id === "reference-search") {
    filters.reference.text = event.target.value;
    referenceResults();
  }
});
main.addEventListener("keydown", event => {
  if (current.mode !== "recall" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      !event.target.closest(".card") || event.target.closest("input, textarea, select, [contenteditable]")) return;
  if (event.key.toLowerCase() === "r") {
    event.preventDefault();
    $("#reveal")?.click();
  }
  if (revealed && ["1", "2", "3"].includes(event.key)) {
    event.preventDefault();
    grade(gradings[Number(event.key) - 1]);
  }
});

const search = $("#search");
const results = $("#results");
let searchIndex = -1;
const index = [
  ...book.chapters.map(chapter => ({id: chapter.id, title: chapter.title, subtitle: "Chapter", text: [chapter.id, chapter.title, chapter.mental].join(" ").toLocaleLowerCase()})),
  ...[...records.values()].map(record => ({id: record.id, title: record.title, subtitle: chapters.get(chapterOf(record.id)).title, text: searchable(record)})),
];

function searchResults() {
  const query = terms(search.value);
  searchIndex = -1;
  search.removeAttribute("aria-activedescendant");
  $("#clear").hidden = !search.value;
  if (!query.length) {
    closeSearch();
    return;
  }
  const found = index.filter(entry => query.every(term => entry.text.includes(term)))
    .sort((a, b) => Number(query.every(term => b.title.toLowerCase().includes(term))) - Number(query.every(term => a.title.toLowerCase().includes(term))));
  results.innerHTML = found.slice(0, 50).map((entry, pos) =>
    `<a id="result-${pos}" role="option" aria-selected="false" tabindex="-1" href="${studyLink(entry.id)}">${escapeHTML(entry.title)}<br><small class="muted">${entry.id} · ${escapeHTML(entry.subtitle)}</small></a>`).join("") ||
    '<p role="status">No matches found.</p>';
  if (found.length > 50) results.insertAdjacentHTML("beforeend", '<p class="small">Showing the first 50 results. Refine your search to see others.</p>');
  results.hidden = false;
  search.setAttribute("aria-expanded", "true");
}

function closeSearch() {
  results.hidden = true;
  search.setAttribute("aria-expanded", "false");
  search.removeAttribute("aria-activedescendant");
  searchIndex = -1;
}
function clearSearch() {
  search.value = "";
  $("#clear").hidden = true;
  closeSearch();
}
search.addEventListener("input", searchResults);
search.addEventListener("focus", searchResults);
search.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeSearch(); return; }
  if (results.hidden) return;
  const choices = [...results.querySelectorAll("a")];
  if (!choices.length) return;
  if (event.key === "Enter") {
    event.preventDefault();
    choices[Math.max(0, searchIndex)].click();
  }
  if (["ArrowDown", "ArrowUp"].includes(event.key)) {
    event.preventDefault();
    searchIndex = (searchIndex < 0 && event.key === "ArrowUp") ? choices.length - 1 :
      (searchIndex + (event.key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length;
    choices.forEach((choice, pos) => choice.setAttribute("aria-selected", pos === searchIndex));
    search.setAttribute("aria-activedescendant", choices[searchIndex].id);
    choices[searchIndex].scrollIntoView({block: "nearest"});
  }
});
$("#clear").onclick = () => { clearSearch(); search.focus(); };
document.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (link?.closest("#results")) clearSearch();
  else if (!event.target.closest(".search-wrap")) closeSearch();
  if (link && link.hash && link.hash === location.hash && link.hash !== "#main") route();
});

function openRail(open) {
  $("#rail").classList.toggle("open", open);
  $("#chapters-toggle").setAttribute("aria-expanded", open);
}
$("#chapters-toggle").onclick = () => openRail(!$("#rail").classList.contains("open"));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $("#rail").classList.contains("open")) {
    openRail(false);
    $("#chapters-toggle").focus();
  }
});
$(".skip").onclick = event => { event.preventDefault(); main.focus(); };

function setTheme() {
  document.documentElement.dataset.theme = state.theme;
  $("#theme").setAttribute("aria-pressed", state.theme === "dark");
  $("#theme").textContent = state.theme === "dark" ? "Light mode" : "Dark mode";
}
$("#theme").onclick = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  setTheme();
  save();
};
$("#export").onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], {type: "application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${book.guide_id}-progress.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("#notice").textContent = "Progress file exported.";
};
$("#import").onclick = () => $("#import-file").click();
$("#import-file").onchange = async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size > 1_000_000) throw new Error("Progress file is too large.");
    let input;
    try { input = JSON.parse(await file.text()); }
    catch { throw new Error("Choose a valid JSON progress file."); }
    state = validateState(input);
    setTheme();
    save();
    reviewed = new Set();
    selectedQuestion = "";
    revealed = false;
    reviewStatus = "";
    render();
    $("#notice").textContent = "Imported progress replaced this browser’s progress.";
  } catch (error) { $("#notice").textContent = error.message; }
};

window.addEventListener("hashchange", route);
if ("ResizeObserver" in window) {
  const header = $(".top");
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--sticky", `${header.offsetHeight}px`);
  }).observe(header);
}
setTheme();
route();
$("#notice").textContent = loadNotice;
