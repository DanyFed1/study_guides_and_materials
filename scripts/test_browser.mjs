/* Run against an isolated headless Chrome with --remote-debugging-port=0. */
import assert from "node:assert/strict";
import {readFile, mkdir, mkdtemp, writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const [profile, artifactRoot, alternateGuide] = process.argv.slice(2);
const [port] = (await readFile(resolve(profile, "DevToolsActivePort"), "utf8")).split("\n");
assert.match(port, /^[0-9]{1,5}$/);
assert.ok(Number(port) > 0 && Number(port) <= 65535, "Expected a local Chrome debugging port");
const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, {method: "PUT", redirect: "error"})).json();
assert.equal(new URL(target.webSocketDebuggerUrl).origin, `ws://127.0.0.1:${port}`);
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((ok, fail) => {
  socket.addEventListener("open", ok, {once: true});
  socket.addEventListener("error", fail, {once: true});
});
const pending = new Map(), exceptions = [], requests = [];
let next = 0;
socket.onmessage = ({data}) => {
  const reply = JSON.parse(data);
  if (reply.method === "Runtime.exceptionThrown") exceptions.push(reply.params.exceptionDetails);
  if (reply.method === "Network.requestWillBeSent") requests.push(reply.params.request.url);
  if (!reply.id) return;
  const {ok, fail} = pending.get(reply.id);
  pending.delete(reply.id);
  if (reply.error) fail(new Error(reply.error.message)); else ok(reply.result);
};
function send(method, params = {}) {
  const id = ++next;
  return new Promise((ok, fail) => {
    pending.set(id, {ok, fail});
    socket.send(JSON.stringify({id, method, params}));
  });
}
async function evaluate(expression) {
  const response = await send("Runtime.evaluate", {expression, awaitPromise: true, returnByValue: true});
  if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  return response.result.value;
}
async function waitFor(expression) {
  for (let retry = 0; retry < 70; retry++) {
    if (await evaluate(expression).catch(() => false)) return;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  throw new Error("Timed out waiting for " + expression);
}
const click = selector => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
const url = pathToFileURL(resolve("output/study_guide.html")).href;
await mkdir(artifactRoot, {recursive: true});
const artifacts = await mkdtemp(resolve(artifactRoot, "run-"));
let deniedStorageScript;
try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Network.emulateNetworkConditions", {offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0});
  await send("Browser.setDownloadBehavior", {behavior: "allow", downloadPath: resolve(artifacts)});
  await send("Page.navigate", {url: url + "#study/CH01"});
  await waitFor("document.querySelector('h1')?.textContent === 'Dimensional Modeling Primer'");
  await evaluate("localStorage.removeItem(storageKey)");
  await send("Page.reload");
  await waitFor("document.querySelector('#complete')?.getAttribute('aria-pressed') === 'false'");
  assert.equal(await evaluate(`new Promise(resolve => {
    const timer = setTimeout(() => resolve(false), 1000);
    document.addEventListener('securitypolicyviolation', event => {
      if (event.effectiveDirective === 'connect-src') {
        clearTimeout(timer);
        resolve(true);
      }
    }, {once: true});
    fetch(location.href).catch(() => {});
  })`), true, "The file must enforce its connection policy");
  assert.equal(await evaluate(`{
    const container = document.createElement('div');
    container.innerHTML = busMatrix('fixture', 'Left = <em>Example</em>, Day | Right = Day, <em>Example</em>');
    container.querySelector('[role=status]').textContent.includes('<em>Example</em>') && !container.querySelector('em')
  }`), true, "Matrix labels must render as text");
  const full = await evaluate("chapters.size > 1");
  await click("#complete");
  await click('[data-bookmark="CH01-C01"]');
  assert.equal(await evaluate("state.completed[0]"), "CH01");
  assert.equal(await evaluate("state.bookmarks[0]"), "CH01-C01");
  await evaluate(`const s=document.querySelector('#search'); s.focus(); s.value='additivity'; s.dispatchEvent(new Event('input',{bubbles:true}));`);
  assert.equal(await evaluate("document.querySelector('#results a').hash"), "#study/CH01-C02");
  await send("Input.dispatchKeyEvent", {type:"keyDown", key:"ArrowDown", code:"ArrowDown", windowsVirtualKeyCode:40});
  await send("Input.dispatchKeyEvent", {type:"keyDown", key:"Enter", code:"Enter", windowsVirtualKeyCode:13});
  await waitFor("location.hash === '#study/CH01-C02' && document.activeElement.id === 'CH01-C02'");
  assert.equal(await evaluate("document.querySelector('#search').value"), "");
  await evaluate(`{const input=document.querySelector('#search');input.value='indubitably nonexistent';input.dispatchEvent(new Event('input',{bubbles:true}));}`);
  assert.equal(await evaluate("document.querySelector('#results').textContent.includes('No matches')"), true);
  await click("#clear");
  assert.equal(await evaluate("document.querySelector('#search').value === '' && document.querySelector('#results').hidden"), true);
  await evaluate("history.back()");
  await waitFor("location.hash === '#study/CH01'");
  await evaluate("history.forward()");
  await waitFor("location.hash === '#study/CH01-C02'");
  await click('a[href="#recall/CH01-Q01"]');
  await waitFor("document.querySelector('h1')?.textContent === 'Recall'");
  assert.equal(await evaluate("document.querySelector('#recall-answer').hidden"), true);
  assert.equal(await evaluate("document.querySelector('[data-grade=Good]').disabled"), true);
  await evaluate("document.querySelector('main article').focus()");
  await send("Input.dispatchKeyEvent", {type:"keyDown", key:"r", code:"KeyR", windowsVirtualKeyCode:82});
  assert.equal(await evaluate("document.querySelector('#recall-answer').hidden"), false);
  await send("Input.dispatchKeyEvent", {type:"keyDown", key:"3", code:"Digit3", windowsVirtualKeyCode:51});
  assert.equal(await evaluate("state.reviews['CH01-Q01'].Good"), 1);
  assert.equal(await evaluate(`state.reviews['CH01-Q01'].due === schedule(undefined,'Good').due`), true);
  assert.deepEqual(await evaluate(`{
    let testReview;
    const days = [0,1,2,3,4].map(() => (testReview=schedule(testReview,'Good',new Date(2028,1,28))).due);
    days.concat(schedule(testReview,'Hard',new Date(2028,1,28)).due,schedule(testReview,'Again',new Date(2028,1,28)).due)
  }`), ["2028-02-29","2028-03-02","2028-03-06","2028-03-13","2028-03-29","2028-02-29","2028-02-28"]);
  await click('a[href="#interview"]');
  await waitFor("document.querySelector('h1')?.textContent === 'Interview'");
  assert.equal(await evaluate("document.querySelector('main details').open"), false);
  await click("main details summary");
  assert.equal(await evaluate("document.querySelector('main details').open"), true);
  await evaluate(`{const input=document.querySelector('[data-filter=difficulty]');input.value='Intermediate';input.dispatchEvent(new Event('change',{bubbles:true}));}`);
  assert.equal(await evaluate("[...document.querySelectorAll('main article')].every(card=>card.innerText.includes('Intermediate'))"), true);
  await click('a[href="#reference"]');
  await waitFor("document.querySelector('h1')?.textContent === 'Reference'");
  await evaluate(`{const input=document.querySelector('[data-filter=kind]');input.value='bookmarks';input.dispatchEvent(new Event('change',{bubbles:true}));}`);
  assert.equal(await evaluate("document.querySelectorAll('main article').length"), 1);
  await click('a[href="#study/CH01-C01"]');
  await waitFor("document.querySelector('h1')?.textContent === 'Dimensional Modeling Primer'");
  await send("Emulation.setEmulatedMedia", {media: "print"});
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.top')).display"), "none");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('#CH01-C01')).breakInside"), "avoid");
  await send("Emulation.setEmulatedMedia", {media: ""});
  await click("#theme");
  assert.equal(await evaluate("document.documentElement.dataset.theme"), "dark");
  await click("#export");
  const downloadPath = resolve(artifacts, "warehouse-toolkit-progress.json");
  let exported;
  for (let retry = 0; retry < 60 && !exported; retry++) {
    try { exported = JSON.parse(await readFile(downloadPath, "utf8")); }
    catch { await new Promise(resolve => setTimeout(resolve, 50)); }
  }
  assert.equal(exported.reviews["CH01-Q01"].rating, "Good");
  assert.equal(exported.guideId, "warehouse-toolkit");
  const {guideId: legacyId, ...legacyProgress} = exported;
  assert.equal(await evaluate(`validateState(${JSON.stringify(legacyProgress)}).guideId`), legacyId);
  await send("Page.reload");
  await waitFor("document.querySelector('main h1')?.textContent === 'Dimensional Modeling Primer'");
  assert.equal(await evaluate("state.theme"), "dark");
  assert.equal(await evaluate("state.completed.includes('CH01')"), true);
  assert.equal(await evaluate("state.bookmarks.includes('CH01-C01')"), true);
  const simulateImport = async data => {
    await evaluate(`{const input=document.querySelector('#import-file');const transfer=new DataTransfer();
      transfer.items.add(new File([${JSON.stringify(JSON.stringify(data))}], 'progress.json', {type:'application/json'}));
      input.files=transfer.files;input.dispatchEvent(new Event('change'));}`);
  };
  await simulateImport({...exported, version: 999});
  await waitFor("document.querySelector('#notice').textContent.includes('Unrecognized')");
  await simulateImport({...exported, completed: [], theme: "light"});
  await waitFor("document.querySelector('#notice').textContent.includes('Imported')");
  assert.equal(await evaluate("state.completed.length === 0 && state.theme === 'light'"), true);
  const firstChapterFigure = ".study-figure img";
  await waitFor(`document.querySelector('${firstChapterFigure}')?.naturalWidth > 0`);
  assert.equal(await evaluate("Boolean(document.querySelector('.study-figure img').alt && document.querySelector('.study-figure figcaption').textContent.trim())"), true);
  await click('header a[href$="/figure"]');
  await waitFor("document.activeElement?.id === 'CH01-C01-figure'");
  await click(".figure-expand");
  await waitFor("document.querySelector('#figure-dialog').open && document.querySelector('#figure-dialog img').naturalWidth > 0");
  await send("Input.dispatchKeyEvent", {type:"keyDown", key:"Escape", code:"Escape", windowsVirtualKeyCode:27});
  await waitFor("!document.querySelector('#figure-dialog').open");
  await click(".figure-expand");
  await click("#figure-dialog form button");
  await waitFor("!document.querySelector('#figure-dialog').open");
  if (full) {
    await evaluate("location.hash='#study/CH03-E02'");
    await waitFor("document.querySelector('h1')?.textContent === 'Inventory'");
    assert.equal(await evaluate("document.querySelector('.matrix [role=status]').textContent.includes('Day, Product, Store')"), true);
    await evaluate(`{const input=document.querySelector('[data-filter=matrix-right]');input.value='2';input.dispatchEvent(new Event('change',{bubbles:true}));}`);
    assert.equal(await evaluate("document.querySelector('.matrix [role=status]').textContent.trim().endsWith('Day, Product')"), true);
    await evaluate("location.hash='#study/CH12-E02'");
    await waitFor("document.querySelector('h1')?.textContent === 'Education'");
    await click("#CH12-E02 details:nth-of-type(2) summary");
    assert.equal(await evaluate("document.querySelector('#CH12-E02 pre').innerText.includes('WHERE NOT EXISTS')"), true);
    assert.equal(await evaluate("document.querySelector('#CH12-E02 .sql-keyword').textContent"), "SELECT");
    await evaluate(`Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true})`);
    await click("#CH12-E02 [data-copy-code]");
    await waitFor("document.activeElement?.tagName === 'TEXTAREA'");
    assert.equal(await evaluate("document.activeElement.value === records.get('CH12-E02').fields.Code"), true);
    await evaluate(`Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedText=text}},configurable:true})`);
    await click("#CH12-E02 [data-copy-code]");
    await waitFor("window.copiedText === records.get('CH12-E02').fields.Code");
    await evaluate("delete navigator.clipboard");
    await evaluate("location.hash='#study/CH09-C02'");
    await waitFor("document.querySelector('h1')?.textContent === 'Financial Services'");
    assert.equal(await evaluate("document.querySelector('#CH09-C02').innerText.includes('lower ≤ value < upper')"), true);
    await evaluate("location.hash='#study/CH17'");
    await waitFor("document.querySelector('h1')?.textContent.includes('Future Outlook')");
  }
  await evaluate("location.hash='#study/CH01'");
  await waitFor("document.querySelector('h1')?.textContent === 'Dimensional Modeling Primer'");
  for (const width of [375,430,768,1024,1440]) {
    const mobile = width <= 430;
    await send("Emulation.setDeviceMetricsOverride", {width, height: 900, deviceScaleFactor: 1, mobile});
    await evaluate("window.scrollTo(0,0)");
    assert.ok(await evaluate("document.documentElement.scrollWidth") <= width, `Overflow at ${width}px`);
    if (width <= 768) {
      await click("#chapters-toggle");
      assert.equal(await evaluate("getComputedStyle(document.querySelector('#rail')).display"), "block");
      await click("#chapters-toggle");
    }
    const screenshot = await send("Page.captureScreenshot", {format: "png"});
    await writeFile(resolve(artifacts, `study-${width}.png`), Buffer.from(screenshot.data, "base64"));
    for (const [mode, title] of [["recall", "Recall"], ["interview", "Interview"], ["reference", "Reference"]]) {
      await evaluate(`location.hash='#${mode}'`);
      await waitFor(`document.querySelector('h1')?.textContent === '${title}'`);
      assert.ok(await evaluate("document.documentElement.scrollWidth") <= width, `Overflow in ${mode} at ${width}px`);
      if (width === 375 || width === 1440) {
        const view = await send("Page.captureScreenshot", {format: "png"});
        await writeFile(resolve(artifacts, `${mode}-${width}.png`), Buffer.from(view.data, "base64"));
      }
    }
    await evaluate("location.hash='#study/CH01'");
    await waitFor("document.querySelector('h1')?.textContent === 'Dimensional Modeling Primer'");
  }
  await send("Emulation.setDeviceMetricsOverride", {width: 375, height: 900, deviceScaleFactor: 1, mobile: true});
  const chapterIds = await evaluate("book.chapters.map(chapter => chapter.id)");
  let figuresChecked = 0;
  for (const id of chapterIds) {
    await evaluate(`location.hash='#study/${id}'`);
    await waitFor(`current.id === '${id}' && [...document.querySelectorAll('.study-figure img')].every(img => img.naturalWidth > 0)`);
    const figures = await evaluate(`[...document.querySelectorAll('.study-figure img')].map(img => ({
      source: img.getAttribute('src'), alt: img.alt, right: img.getBoundingClientRect().right
    }))`);
    assert.ok(figures.length > 0, `No images in ${id}`);
    assert.ok(figures.every(figure => figure.source.startsWith('data:image/') && figure.alt && figure.right <= 376), `Invalid or overflowing figure in ${id}`);
    figuresChecked += figures.length;
  }
  assert.equal(figuresChecked, await evaluate("book.chapters.flatMap(chapter => chapter.records).filter(record => record.figure).length"));
  console.log(`Passed offline image loading and small-screen fit for ${figuresChecked} figures.`);
  // Capture a compact review sheet so labels and relationships can be inspected together.
  await send("Emulation.setDeviceMetricsOverride", {width: 1200, height: 1280, deviceScaleFactor: 1, mobile: false});
  for (let first = 0; first < figuresChecked; first += 6) {
    await evaluate(`{
      document.querySelector('#figure-review-sheet')?.remove();
      const sheet = document.createElement('section');
      sheet.id = 'figure-review-sheet';
      sheet.style.cssText = 'position:fixed;inset:0;z-index:99;background:white;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;gap:12px;padding:12px';
      const visuals = book.chapters.flatMap(chapter => chapter.records).filter(record => record.figure);
      for (const record of visuals.slice(${first}, ${first + 6})) {
        const img = document.createElement('img');
        img.alt = record.figure.alt;
        img.src = book.figures[record.figure.path];
        img.style.cssText = 'display:block;width:100%;height:auto';
        sheet.append(img);
      }
      document.body.append(sheet);
    }`);
    await waitFor("[...document.querySelectorAll('#figure-review-sheet img')].every(img => img.naturalWidth > 0)");
    const sheet = await send("Page.captureScreenshot", {format: "png"});
    await writeFile(resolve(artifacts, `figures-${first + 1}.png`), Buffer.from(sheet.data, "base64"));
  }
  await evaluate("document.querySelector('#figure-review-sheet').remove()");
  await send("Emulation.setDeviceMetricsOverride", {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false});
  await evaluate("location.hash='#study/CH01'");
  await waitFor("document.querySelector('h1')?.textContent === 'Dimensional Modeling Primer'");
  await click("#theme");
  const dark = await send("Page.captureScreenshot", {format: "png"});
  await writeFile(resolve(artifacts, "study-dark-1440.png"), Buffer.from(dark.data, "base64"));
  ({identifier: deniedStorageScript} = await send("Page.addScriptToEvaluateOnNewDocument", {source:"Object.defineProperty(window,'localStorage',{get(){throw new Error('test denied')}})"}));
  await send("Page.reload");
  await waitFor("document.querySelector('#storage-note')?.textContent.includes('unavailable')");
  await click("#complete");
  assert.equal(await evaluate("state.completed.includes('CH01')"), true);
  if (alternateGuide) {
    await send("Page.removeScriptToEvaluateOnNewDocument", {identifier: deniedStorageScript});
    deniedStorageScript = null;
    await send("Page.navigate", {url: pathToFileURL(resolve(alternateGuide)).href});
    await waitFor("typeof book !== 'undefined' && book.guide_id !== 'warehouse-toolkit' && Boolean(document.querySelector('main h1'))");
    assert.equal(await evaluate("document.title.startsWith(book.title)"), true);
    assert.equal(await evaluate("storageKey === book.guide_id + '-playbook-v1'"), true);
    await evaluate("localStorage.removeItem(storageKey)");
    await send("Page.reload");
    await waitFor("document.querySelector('#complete')?.getAttribute('aria-pressed') === 'false'");
    await simulateImport(exported);
    await waitFor("document.querySelector('#notice').textContent.includes('another guide')");
    assert.equal(await evaluate("state.completed.length === 0"), true);
    console.log("Passed second-guide branding and progress isolation.");
  }
  assert.deepEqual(requests.filter(url => /^https?:/.test(url)), []);
  assert.deepEqual(exceptions, []);
  console.log(`Passed ${full ? "complete-guide" : "representative-chapter"} Chrome checks: offline file, navigation, search, assessment, scheduling, persistence, import/export, responsive viewports, and restricted storage.`);
  console.log(artifacts);
} finally {
  if (deniedStorageScript) await send("Page.removeScriptToEvaluateOnNewDocument", {identifier: deniedStorageScript});
  socket.close();
  await fetch(`http://127.0.0.1:${port}/json/close/${encodeURIComponent(target.id)}`, {redirect: "error"});
}
