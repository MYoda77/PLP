// Runs the whole course through the same Python code the app uses:
// every solution must pass its checks, no starter may pass, and every example must run.
import { readFileSync } from "node:fs";
import { loadPyodide } from "pyodide";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => f !== "app.js");
globalThis.document = { baseURI: "http://localhost/" };
const { COURSE, HARNESS, packsFor, Git, PLACEMENT } = new Function(scripts.map(f => readFileSync(new URL(f, root), "utf8")).join("\n") + "\nreturn { COURSE, HARNESS, packsFor, Git: typeof Git === 'undefined' ? null : Git, PLACEMENT };")();

const py = await loadPyodide();
py.runPython(HARNESS);
const have = new Set();
const load = job => {
  const missing = packsFor(job).filter(n => !have.has(n));
  missing.forEach(n => { py.globals.get("unpack")(readFileSync(new URL(`pyodide/packages/${n}.json`, root), "utf8")); have.add(n); });
  py.globals.get("warm")(JSON.stringify(missing));
};
const check = (src, e) => load({ src, ...e }) || JSON.parse(py.globals.get("check")(src, JSON.stringify(e.checks), JSON.stringify(e.files || {})));
const run = (src, mode, files) => load({ src, mode, files }) || JSON.parse(py.globals.get("go")(src, "[]", 1, mode, () => {}, JSON.stringify(files || {})));

const only = process.argv[2] && Number(process.argv[2]);   // npm test -- 3 checks level 3 alone

const problems = [], ids = new Set();
const fail = (...a) => problems.push(a.join(" "));
let solved = 0, asked = 0;
const pages = new Set(["path", "playground", "progress", "review", "placement", "beginner", "advanced-beginner", "intermediate", "advanced", "expert", "ai-foundations"]);   // names app.js uses in the address
for (const l of COURSE) {
  if (pages.has(l.id)) fail("this id is taken already:", l.id);
  pages.add(l.id);
  if (only && only !== (l.level || 1)) continue;
  if (l.example) for (const mode of ["run", "trace"]) {
    const r = run(l.example, mode, l.files);
    if (r.error || r.need || r.cut === "output") fail(l.id, "example:", JSON.stringify(r.error || r.cut || "asks for input"));
  }
  for (const id of l.needs || []) if (!COURSE.some(x => x.id === id)) fail(l.id, "needs an unknown lesson:", id);
  for (const e of l.exercises) {
    if (ids.has(e.id)) fail("two exercises share the id", e.id);
    ids.add(e.id);
    if (e.colab) {
      const books = [`${e.colab}.ipynb`, `solutions/${e.colab}.ipynb`].map(n => JSON.parse(readFileSync(new URL("notebooks/" + n, root), "utf8")).cells.map(c => c.source.join("")).join("\n"));
      if (!books.every(b => b.includes(`f"${e.colab}:{_score}"`))) fail(e.id, "the notebook gives a code for another lesson");
    } else if (e.git) {
      const start = new Git(e.git), end = new Git(e.git);
      e.solution.split("\n").forEach(c => end.run(c));
      if (e.tasks.every(t => t[1](start))) fail(e.id, "is finished before it starts");
      e.tasks.forEach(t => t[1](end) || fail(e.id, "solution misses:", t[0]));
    } else {
      check(e.solution, e).forEach(([label, ok, why]) => ok || fail(e.id, "solution fails:", label, why));
      if (check(e.starter, e).every(c => c[1])) fail(e.id, "starter already passes");
    }
    solved++;
  }
  for (const q of l.quiz || []) { asked++; if (q.a[q.c] === undefined) fail(l.id, "quiz answer missing:", q.q); }
}
for (const q of only ? [] : PLACEMENT) {
  if (!COURSE.some(l => l.id === q.lesson && l.quiz)) fail("placement test: unknown lesson", q.lesson);
  if (q.a[q.c] === undefined) fail("placement test: answer missing:", q.lesson);
  if (!q.prints) continue;
  const out = run(q.code, "run").parts.map(p => p[1]).join("").trim();
  if (out !== q.a[q.c]) fail("placement test:", q.lesson, "prints", JSON.stringify(out), "and not", JSON.stringify(q.a[q.c]));
}
console.log(`${COURSE.length} lessons and projects, ${solved} exercises, ${asked} quiz questions`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log("All good");
