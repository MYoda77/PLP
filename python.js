// Runs Python in the browser with Pyodide, inside a worker, so a runaway loop cannot freeze the page.
const PYODIDE = new URL("pyodide/", document.baseURI).href;   // Pyodide 314.0.7, kept beside the page

const HARNESS = String.raw`
import importlib, types, contextlib, sys, io, json, os, random, shutil, tempfile, traceback, builtins, time, re
FILE = "<your code>"
time.sleep = lambda s=0: None   # waiting would only freeze the lesson
LIMIT = 40000

class NeedInput(BaseException): pass
class Enough(BaseException): pass
class TooMuch(BaseException): pass
class CheckFail(Exception): pass

TIPS = {
 "NameError": "Python does not know that name. Check the spelling, and that you gave it a value first.",
 "TypeError": "Two types do not fit together here. A number and a string cannot be added, for example.",
 "ValueError": "The type is right but the value is not, such as int('ten').",
 "IndexError": "That position is past the end of the list. Positions start at 0.",
 "KeyError": "The dictionary has no such key.",
 "ZeroDivisionError": "Something was divided by zero.",
 "IndentationError": "The spaces at the start of a line do not line up. Blocks go in by four spaces.",
 "SyntaxError": "Python could not read this line. Look for a missing colon, quote or bracket, here or on the line above.",
 "AttributeError": "That value has no such method. Check its type and the spelling.",
 "UnboundLocalError": "Inside a function, this name was used before it was given a value.",
 "RecursionError": "A function kept calling itself without stopping.",
 "ModuleNotFoundError": "That module is not available here. The standard library is.",
 "AssertionError": "The test on this line is not true. Either the code is wrong or the test is.",
 "FileNotFoundError": "There is no such file. Check the name. Files from an earlier run are gone, so create the file first.",
 "OSError": "Python could not open or reach that. Web requests do not work in here.",
}

class IO:
    def __init__(self, inputs, on_need=None):
        self.inputs, self.used, self.parts, self.size = list(inputs), 0, [], 0
        self.prompt, self.need, self.on_need = "", False, on_need
    def write(self, s, kind="o"):
        s = str(s)
        if not s: return 0
        self.size += len(s)
        if self.size > LIMIT: raise TooMuch()
        if self.parts and self.parts[-1][0] == kind: self.parts[-1][1].append(s)
        else: self.parts.append((kind, [s]))
        return len(s)
    def flush(self): pass
    def isatty(self): return False
    def input(self, prompt=""):
        prompt = str(prompt)
        self.write(prompt, "p")
        if self.used >= len(self.inputs):
            self.need = True
            if self.on_need: self.on_need(json.dumps(self.dump()))
            raise NeedInput()
        line = self.inputs[self.used]; self.used += 1
        self.write(line + "\n", "i")
        return line
    def dump(self): return [[k, "".join(v)] for k, v in self.parts]
    def text(self, kinds="op"): return "".join("".join(v) for k, v in self.parts if k in kinds)

def explain(e):
    name = type(e).__name__
    line = None
    if isinstance(e, SyntaxError) and e.filename == FILE:
        line, msg = e.lineno, e.msg
    else:
        msg = str(e)
        for f in traceback.extract_tb(e.__traceback__):
            if f.filename == FILE: line = f.lineno
    tip = next((TIPS[c.__name__] for c in type(e).__mro__ if c.__name__ in TIPS), "")
    return {"name": name, "msg": msg, "line": line, "tip": tip}

def show(v, depth=0):
    def short(x):
        try: s = repr(x)
        except Exception: s = "<" + type(x).__name__ + ">"
        s = re.sub(r" at 0x[0-9a-f]+", "", s)
        return s if len(s) < 60 else s[:57] + "..."
    t = type(v).__name__
    if t in ("list", "tuple"): return {"t": t, "items": [short(x) for x in v[:24]], "more": max(0, len(v) - 24)}
    if t == "dict": return {"t": t, "pairs": [[short(k), short(x)] for k, x in list(v.items())[:24]], "more": max(0, len(v) - 24)}
    if t == "function": return {"t": t, "v": v.__name__ + "()"}
    if isinstance(v, type): return {"t": "class", "v": v.__name__}
    if type(v).__module__ in ("__main__", "lesson") and hasattr(v, "__dict__"):   # an object of the learner's own class
        return {"t": t, "pairs": [[k, short(x)] for k, x in list(vars(v).items())[:24]], "more": max(0, len(vars(v)) - 24)}
    return {"t": t, "v": short(v)}

def names(d): return {k: show(v) for k, v in list(d.items()) if not k.startswith("__") and type(v).__name__ != "module"}

@contextlib.contextmanager
def inside(box):
    """Work in the folder, and let programs import the .py files in it."""
    here, path, argv, before = os.getcwd(), sys.path[:], sys.argv, set(sys.modules)
    os.chdir(box); sys.path.insert(0, box); sys.argv = ["program.py"]; sys.dont_write_bytecode = True
    importlib.invalidate_caches()
    try: yield
    finally:
        os.chdir(here); sys.path[:] = path; sys.argv = argv
        for n in set(sys.modules) - before:
            if str(getattr(sys.modules[n], "__file__", "") or "").startswith(box): del sys.modules[n]

def put(box, files):
    for name, text in (files or {}).items():
        with open(os.path.join(box, name), "w", encoding="utf-8") as f: f.write(text)

def execute(src, io_, box, seed=0, name="__main__", steps=None):
    """Run src with io_ as its screen and keyboard. Returns (namespace, exception or None)."""
    module = types.ModuleType(name)           # a real module, so that unittest.main() and the like can find it
    ns = module.__dict__; ns["__builtins__"] = builtins
    keep = sys.modules.get(name); sys.modules[name] = module
    random.seed(seed)
    old = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = io_
    builtins.input = io_.input
    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILE: return None
        if frame.f_code.co_name.startswith("<") and frame.f_code.co_name != "<module>": return None
        body = not frame.f_code.co_flags & 2           # the top level, or the body of a class
        if event == "line" or event == "return" and not body:
            if len(steps) >= 500: raise Enough()
            stack, f = [], frame
            while f:
                if f.f_code.co_filename == FILE: stack.append(f)
                f = f.f_back
            scopes = [["Program" if s.f_code.co_name == "<module>" else ("class " + s.f_code.co_name if not s.f_code.co_flags & 2 else s.f_code.co_name + "()"), names(s.f_locals)] for s in reversed(stack)]
            steps.append({"line": frame.f_lineno, "ret": show(arg) if event == "return" else None, "scopes": scopes, "out": io_.dump()})
        return tracer
    err = None
    try:
        code = compile(src, FILE, "exec")
        with inside(box):
            if steps is not None: sys.settrace(tracer)
            try: exec(code, ns)
            finally: sys.settrace(None)
    except (Exception, SystemExit, KeyboardInterrupt, NeedInput, Enough, TooMuch) as e:
        err = e
    finally:
        if keep is None: sys.modules.pop(name, None)
        else: sys.modules[name] = keep
        sys.stdout, sys.stderr, builtins.input = old
    if isinstance(err, SystemExit): err = None
    return ns, err

def go(src, inputs, seed, mode, on_need, files="{}"):
    io_ = IO(json.loads(inputs), on_need)
    steps = [] if mode == "trace" else None
    box = tempfile.mkdtemp()
    try:
        put(box, json.loads(files))
        ns, err = execute(src, io_, box, seed, steps=steps)
    finally: shutil.rmtree(box, ignore_errors=True)
    r = {"parts": io_.dump(), "need": io_.need, "error": None, "steps": steps, "cut": None}
    if io_.need: pass
    elif isinstance(err, Enough): r["cut"] = "steps"
    elif isinstance(err, TooMuch): r["cut"] = "output"
    elif err is not None: r["error"] = explain(err)
    if steps is not None and not io_.need and not r["cut"]:
        steps.append({"line": None, "ret": None, "scopes": [["Program", names(ns)]], "out": io_.dump()})
    return json.dumps(r)

class Result: pass

def fail_if(io_, err, what):
    if io_.need: raise CheckFail(f"{what} asked for more input than this check typed ({', '.join(io_.inputs) or 'nothing'}).")
    if isinstance(err, TooMuch): raise CheckFail(f"{what} printed far too much. Is a loop running on?")
    if err is not None:
        x = explain(err)
        where = f" on line {x['line']}" if x["line"] else ""
        raise CheckFail(f"{what} stopped with {x['name']}{where}" + (f": {x['msg']}" if x['msg'] else "."))

def check(src, checks, files="{}"):
    given, box = json.loads(files), None      # each check gets a fresh folder, shared by everything it runs
    def read(name):
        path = os.path.join(box, name)
        if not os.path.isfile(path): raise CheckFail(f"Your program did not create {name}.")
        with open(path, encoding="utf-8") as f: return f.read()
    def run(*inputs, main=True, swap=None, files=None):
        put(box, files)
        s = src
        if swap:
            if swap[0] not in s: raise CheckFail("Please leave the first line, with the list, as it was. This check swaps in another list.")
            s = s.replace(*swap)
        io_ = IO(inputs)
        ns, err = execute(s, io_, box, name="__main__" if main else "lesson")
        fail_if(io_, err, "Your program")
        r = Result(); r.vars, r.out, r.printed = ns, io_.text(), io_.text("o")
        def call(fn, *args, inputs=()):
            f = ns.get(fn)
            if not callable(f): raise CheckFail(f"I could not find a function called {fn}.")
            io2, old, err, c = IO(inputs), (sys.stdout, builtins.input), None, Result()
            sys.stdout, builtins.input = io2, io2.input
            try:
                with inside(box): c.value = f(*args)
            except (Exception, NeedInput, TooMuch) as e: err = e
            finally: sys.stdout, builtins.input = old
            fail_if(io2, err, f"{fn}({', '.join(map(repr, args))})")
            c.out = io2.text("o")
            return c
        r.call = call
        return r
    results = []
    for label, code in json.loads(checks):
        box = tempfile.mkdtemp(); put(box, given)
        try:
            exec(code, {"run": run, "read": read, "source": src, "folder": box})
            results.append([label, True, ""])
        except (CheckFail, AssertionError) as e: results.append([label, False, str(e)])
        except Exception as e: results.append([label, False, f"The check could not finish: {type(e).__name__}: {e}"])
        finally: shutil.rmtree(box, ignore_errors=True)
    return json.dumps(results)
`;

const WORKER = `
const realFetch = self.fetch.bind(self);
let bytes = 0;
self.fetch = async (...a) => {           // counts bytes so the page can show real progress
  const r = await realFetch(...a);
  if (!r.ok || !r.body || String(a[0]).startsWith("blob:")) return r;
  const count = new TransformStream({ transform(c, t) { bytes += c.byteLength; postMessage({ bytes }); t.enqueue(c); } });
  return new Response(r.body.pipeThrough(count), { status: r.status, headers: r.headers });
};
// Python's standard library is kept as plain source text in stdlib.json. Pyodide wants a zip, so pack one here (stored, not compressed).
const pack = files => {
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  const out = [], index = [], enc = new TextEncoder(); let at = 0;
  for (const f of files) {
    const name = enc.encode(f.path), data = enc.encode(f.text);
    let crc = -1; for (let i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 255] ^ (crc >>> 8);
    const about = new DataView(new ArrayBuffer(26));   // the fields that the local and the central header share
    about.setUint16(0, 20, true); about.setUint16(2, 0x800, true); about.setUint16(8, 0x21, true);
    about.setUint32(10, ~crc >>> 0, true); about.setUint32(14, data.length, true); about.setUint32(18, data.length, true); about.setUint16(22, name.length, true);
    const tail = new DataView(new ArrayBuffer(14)); tail.setUint32(10, at, true);
    out.push(Uint8Array.of(80, 75, 3, 4), about.buffer, name, data);
    index.push(Uint8Array.of(80, 75, 1, 2, 20, 0), about.buffer, tail.buffer, name);
    at += 30 + name.length + data.length;
  }
  const size = index.reduce((n, p) => n + p.byteLength, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...out, ...index, end.buffer]);
};
let py;
const ready = (async () => {
  const { loadPyodide } = await import("${PYODIDE}pyodide.mjs");
  const lib = await fetch("${PYODIDE}stdlib.json");
  if (!lib.ok) throw new Error("the standard library is missing");
  const stdLibURL = URL.createObjectURL(pack(await lib.json()));
  py = await loadPyodide({ indexURL: "${PYODIDE}", stdLibURL });
  URL.revokeObjectURL(stdLibURL);
  py.runPython(${JSON.stringify(HARNESS)});
  postMessage({ ready: true });
})().catch(e => postMessage({ failed: String(e && e.message || e) }));
onmessage = async ({ data: d }) => {
  await ready;
  if (!py) return;
  try {
    const text = d.mode === "check"
      ? py.globals.get("check")(d.src, JSON.stringify(d.checks), JSON.stringify(d.files || {}))
      : py.globals.get("go")(d.src, JSON.stringify(d.inputs), d.seed, d.mode, parts => postMessage({ id: d.id, need: JSON.parse(parts) }), JSON.stringify(d.files || {}));
    postMessage({ id: d.id, result: JSON.parse(text) });
  } catch (e) { postMessage({ id: d.id, crash: String(e.message || e).slice(-400) }); }
};`;

const Python = {
  state: "off", bytes: 0, error: "", listeners: new Set(), job: null, n: 0,
  tell() { this.listeners.forEach(f => f()); },
  start() {
    if (this.worker) return;
    this.state = "loading"; this.bytes = 0; this.tell();
    this.boot = new Promise(done => { this.booted = done; });
    try {
      const url = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" }));
      this.worker = new Worker(url, { type: "module" });
    } catch (e) { return this.fail(String(e.message || e)); }
    this.worker.onerror = e => { if (this.state === "loading") this.fail(e.message || "the Python worker did not start"); };
    this.worker.onmessage = ({ data: d }) => {
      if (d.bytes) { this.bytes = d.bytes; this.tell(); }
      else if (d.ready) { this.state = "ready"; this.tell(); this.booted(true); }
      else if (d.failed) this.fail(d.failed);
      else if (this.job && d.id === this.job.id) {
        if (d.need) this.job.need = d.need;
        else this.finish(d.crash ? { crash: d.crash } : { ok: d.result });
      }
    };
  },
  fail(why) { this.kill(); this.state = "failed"; this.error = why; this.booted?.(false); this.tell(); },
  kill() { this.worker?.terminate(); this.worker = null; this.state = "off"; },
  finish(r) { const j = this.job; if (!j) return; clearTimeout(j.timer); this.job = null; j.done(r); },
  stop(why = "stopped") {               // also used when a run takes too long
    const j = this.job; if (!j) return;
    this.kill(); this.start();
    this.finish(j.need ? { ok: { parts: j.need, need: true } } : { [why]: true });
  },
  async run(job) {
    this.stop();
    this.start();
    if (!await this.boot) return { crash: "Python did not load: " + this.error };
    if (this.job) return { stopped: true };
    return new Promise(done => {
      this.job = { ...job, id: ++this.n, done };
      this.job.timer = setTimeout(() => this.stop("slow"), 8000);
      this.worker.postMessage({ ...job, id: this.job.id });
    });
  }
};
