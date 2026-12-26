// Runs Python in the browser with Pyodide, inside a worker, so a runaway loop cannot freeze the page.
const PYODIDE = new URL("pyodide/", document.baseURI).href;   // Pyodide 314.0.7, kept beside the page

const HARNESS = String.raw`
import importlib, types, contextlib, sys, io, json, os, random, shutil, tempfile, traceback, builtins, time, re
FILE = "<your code>"

# ---------- a clock that can jump ----------
# Waiting would only freeze the lesson, so sleep() moves the clock forward instead. Programs still see the right times,
# also when they wait for several things at once: asyncio and threads below use the same clock.
SKIPPED = 0.0
def _jumping(real): return lambda: real() + SKIPPED
for _n in ("time", "monotonic", "perf_counter"): setattr(time, _n, _jumping(getattr(time, _n)))
def _sleep(seconds=0):
    global SKIPPED
    if seconds < 0: raise ValueError("sleep length must be non-negative")
    SKIPPED += seconds
time.sleep = _sleep

def jump_to(moment):
    """Go to a moment on the skipped clock, but never back."""
    global SKIPPED
    SKIPPED = max(SKIPPED, moment)

def aside(work):
    """Do the work at once, but give the time that it slept back. Returns (result, error, when it would be done)."""
    global SKIPPED
    start, result, error = SKIPPED, None, None
    try: result = work()
    except Exception as e: error = e
    done, SKIPPED = SKIPPED, start
    return result, error, done

def virtual_time():
    """This build of Python has no threads, and asyncio.run needs a browser feature that is not everywhere.
    These stand-ins behave the same for programs that wait, which is what the lessons are about."""
    import asyncio, asyncio.base_events, threading, concurrent.futures as cf, concurrent.futures.thread as cft, contextvars, sys as _sys

    class Never: 
        def select(self, timeout=None):
            if timeout is None: raise RuntimeError("the program waits for something that never comes")
            jump_to(SKIPPED + max(0, timeout)); return []
        def close(self): pass
    class Loop(asyncio.BaseEventLoop):
        def __init__(self): super().__init__(); self._selector = Never()
        def _process_events(self, events): pass
        def _write_to_self(self): pass
        def time(self): return time.monotonic()
        def run_in_executor(self, executor, work, *args):
            result, error, done = aside(lambda: contextvars.copy_context().run(work, *args))
            later = self.create_future()
            def finish():
                if not later.done(): later.set_exception(error) if error else later.set_result(result)
            self.call_later(max(0, done - SKIPPED), finish)
            return later
    def run(main, *, debug=None, loop_factory=None):
        outer = asyncio.events._get_running_loop()      # the loop of the page itself
        if outer and isinstance(outer, Loop): main.close(); raise RuntimeError("asyncio.run() cannot be called from a running event loop")
        asyncio.events._set_running_loop(None)
        try:
            with asyncio.Runner(debug=debug, loop_factory=loop_factory or Loop) as runner: return runner.run(main)
        finally: asyncio.events._set_running_loop(outer)
    asyncio.run = run
    asyncio.new_event_loop = Loop

    def start(self):
        if getattr(self, "_done_at", None) is not None: raise RuntimeError("threads can only be started once")
        _, error, self._done_at = aside(self.run)
        if error: print(f"Exception in thread {self.name}: {type(error).__name__}: {error}", file=_sys.stderr)
    def join(self, timeout=None):
        if getattr(self, "_done_at", None) is None: raise RuntimeError("cannot join thread before it is started")
        jump_to(self._done_at)
    threading.Thread.start, threading.Thread.join = start, join
    threading.Thread.is_alive = lambda self: (getattr(self, "_done_at", None) or 0) > SKIPPED

    class Future(cf.Future):
        _done_at = 0.0
        def result(self, timeout=None): jump_to(self._done_at); return super().result(timeout)
        def exception(self, timeout=None): jump_to(self._done_at); return super().exception(timeout)
    class Pool(cf.Executor):
        def __init__(self, max_workers=None, thread_name_prefix="", initializer=None, initargs=()):
            if max_workers is not None and max_workers <= 0: raise ValueError("max_workers must be greater than 0")
            self._free, self._all, self._closed = [SKIPPED] * (max_workers or 8), [], False
        def submit(self, fn, /, *args, **kwargs):
            global SKIPPED
            if self._closed: raise RuntimeError("cannot schedule new futures after shutdown")
            now, i = SKIPPED, self._free.index(min(self._free))
            SKIPPED = max(now, self._free[i])
            result, error, done = aside(lambda: fn(*args, **kwargs))
            SKIPPED, self._free[i] = now, done
            f = Future(); f._done_at = done; self._all.append(f)
            f.set_exception(error) if error else f.set_result(result)
            return f
        def shutdown(self, wait=True, *, cancel_futures=False):
            self._closed = True
            if wait: jump_to(max(self._free))
    def as_completed(futures, timeout=None):
        for f in sorted(set(futures), key=lambda f: f._done_at): jump_to(f._done_at); yield f
    def wait(futures, timeout=None, return_when="ALL_COMPLETED"):
        futures = set(futures); times = [f._done_at for f in futures] or [0]
        jump_to(min(times) if return_when == "FIRST_COMPLETED" else max(times))
        done = {f for f in futures if f._done_at <= SKIPPED}
        return cf.DoneAndNotDoneFutures(done, futures - done)
    cf.ThreadPoolExecutor = cft.ThreadPoolExecutor = Pool
    cf.as_completed, cf.wait = as_completed, wait
virtual_time()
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
 "ModuleNotFoundError": "That module is not available here. The standard library is, and so are Flask, pytest, NumPy, pandas, Matplotlib, seaborn, SciPy, scikit-learn, Beautiful Soup, FastAPI, DuckDB and OpenCV.",
 "OperationalError": "The database could not run this SQL. Look for a typo, or a table or column that does not exist.",
 "IntegrityError": "The database refused this, because it breaks a rule of the table, such as UNIQUE or NOT NULL.",
 "TemplateNotFound": "Flask looks for templates in the folder templates. Check the name.",
 "PatternError": "Python could not read this regular expression. Look for a bracket that is never closed.",
 "AssertionError": "The test on this line is not true. Either the code is wrong or the test is.",
 "FileNotFoundError": "There is no such file. Check the name. Files from an earlier run are gone, so create the file first.",
 "OSError": "Python could not open or reach that. Web requests do not work in here.",
}

class IO:
    encoding = "utf-8"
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
        path = os.path.join(box, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f: f.write(text)

# ---------- packages: Flask, pytest and the style tools ----------
SITE_PACKAGES = "/packages"

def unpack(text):
    found = json.loads(text)
    if "zip" in found:                     # packages with compiled code
        import base64, zipfile
        with zipfile.ZipFile(io.BytesIO(base64.b64decode(found["zip"]))) as z: z.extractall(SITE_PACKAGES)
        found = []
    for f in found:
        path = os.path.join(SITE_PACKAGES, f["path"])
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as out: out.write(f["text"])
    if SITE_PACKAGES not in sys.path: sys.path.append(SITE_PACKAGES)
    importlib.invalidate_caches()

def pbkdf2(name, password, salt, rounds, dklen=None):
    """hashlib.pbkdf2_hmac, which this build of Python leaves out."""
    import hashlib, hmac
    size = hashlib.new(name).digest_size
    start, out = hmac.new(password, digestmod=name), b""
    for block in range(1, -(-(dklen or size) // size) + 1):
        h = start.copy(); h.update(salt + block.to_bytes(4, "big")); last = h.digest()
        total = int.from_bytes(last, "big")
        for _ in range(rounds - 1):
            h = start.copy(); h.update(last); last = h.digest(); total ^= int.from_bytes(last, "big")
        out += total.to_bytes(size, "big")
    return out[:dklen or size]

SHOWN = []       # the figures that plt.show() was called for

def ready_charts():
    os.environ["MPLBACKEND"] = "svg"; os.environ["MPLCONFIGDIR"] = "/tmp/matplotlib"
    import matplotlib, warnings
    matplotlib.use("svg")
    warnings.filterwarnings("ignore", category=matplotlib.MatplotlibDeprecationWarning)
    import matplotlib.pyplot as plt
    def show(*a, **k):
        for n in plt.get_fignums():
            f = plt.figure(n)
            if f not in SHOWN: SHOWN.append(f)
            plt.close(f)
    plt.show = show

def figures():
    """Every figure of the program that just ran, also when it forgot plt.show()."""
    if "matplotlib.pyplot" not in sys.modules: return []
    sys.modules["matplotlib.pyplot"].show()
    found = SHOWN[:]; SHOWN.clear()
    return found

def fresh_charts():
    if "matplotlib.pyplot" in sys.modules:
        plt = sys.modules["matplotlib.pyplot"]; plt.close("all"); SHOWN.clear(); plt.rcdefaults(); plt.switch_backend("svg")

def ready_api():
    """FastAPI needs threads for plain functions, and its TestClient needs them as well. Do both without."""
    import asyncio, types as t, anyio.to_thread, httpx
    async def at_once(work, *args, **k): return work(*args)
    anyio.to_thread.run_sync = at_once
    class Inside(httpx.BaseTransport):
        """Hands each request straight to the app, without a network."""
        def __init__(self, app, strict): self.app, self.strict = app, strict
        def handle_request(self, request):
            body = request.read()
            async def visit():
                got, sent = {"headers": [], "body": b"", "status": 500}, False
                async def receive():
                    nonlocal sent
                    if sent: return {"type": "http.disconnect"}
                    sent = True; return {"type": "http.request", "body": body, "more_body": False}
                async def send(m):
                    if m["type"] == "http.response.start": got.update(status=m["status"], headers=m.get("headers", []))
                    if m["type"] == "http.response.body": got["body"] += m.get("body", b"")
                url = request.url
                scope = {"type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1", "method": request.method, "scheme": url.scheme, "path": url.path, "raw_path": url.raw_path.split(b"?")[0],
                    "query_string": url.query, "root_path": "", "headers": [(k.lower(), v) for k, v in request.headers.raw], "client": ("testclient", 50000), "server": (url.host, 80), "state": {}}
                try: await self.app(scope, receive, send)
                except Exception:
                    if self.strict: raise
                return got
            got = asyncio.run(visit())
            return httpx.Response(got["status"], headers=got["headers"], content=got["body"], request=request)
    class TestClient(httpx.Client):
        __test__ = False
        def __init__(self, app, base_url="http://testserver", raise_server_exceptions=True, headers=None, cookies=None, follow_redirects=True, **k):
            self.app = app
            super().__init__(transport=Inside(app, raise_server_exceptions), base_url=base_url, headers={"user-agent": "testclient", **(headers or {})}, cookies=cookies, follow_redirects=follow_redirects)
    stand_in = t.ModuleType("starlette.testclient"); stand_in.TestClient = TestClient
    sys.modules["starlette.testclient"] = stand_in
    server = t.ModuleType("uvicorn")
    server.run = lambda app, *a, **k: print("Your API is running. Try it in the small browser below.")
    sys.modules["uvicorn"] = server
    import fastapi, fastapi.testclient

def warm(names):
    """Import the slow ones now, so that this does not count as the learner's time."""
    for n in json.loads(names):
        if n == "flask":
            import flask, flask.testing
            def serve(app, *a, **k): print(" * Your site is running. Try it in the small browser below.")
            flask.Flask.run = serve            # the real one would wait for visitors forever
            import hashlib, werkzeug.security as safe
            if not hasattr(hashlib, "scrypt"):  # so use the other method, with few rounds, because it is slow in here
                hashlib.pbkdf2_hmac = pbkdf2
                safe.DEFAULT_PBKDF2_ITERATIONS = 1000
                safe.generate_password_hash.__defaults__ = ("pbkdf2:sha256", 16)
        if n == "api": ready_api()
        if n == "vision": import cv2
        if n == "duckdb": import duckdb
        if n == "pytest": import pytest
        if n == "numpy": import numpy
        if n == "pandas": import pandas
        if n == "charts": ready_charts()
        if n == "learn":
            import warnings
            warnings.filterwarnings("ignore", module="threadpoolctl")
            import scipy.stats, sklearn.linear_model, sklearn.model_selection
        if n == "style": import pyflakes.checker, pycodestyle, black

def run_tests(src, box, extra=""):
    """What the command pytest does with this file. Returns (passed, failed, output)."""
    import pytest
    count = {"passed": 0, "failed": 0}
    class Count:
        def pytest_runtest_logreport(self, report):
            if report.when == "call" or report.failed: count["passed" if report.passed else "failed"] += 1
        def pytest_collectreport(self, report):
            if report.failed: count["failed"] += 1
    out, keep = io.StringIO(), (sys.stdout, sys.stderr, builtins.input, os.environ.get("COLUMNS"))
    put(box, {"test_program.py": src + "\n\n" + extra})
    os.environ["COLUMNS"] = "72"
    sys.stdout = sys.stderr = out
    def no_input(*a): raise RuntimeError("tests cannot wait for input()")
    builtins.input = no_input
    try:
        with inside(box):
            pytest.main(["-q", "--color=no", "--tb=short", "-p", "no:cacheprovider", "-p", "no:warnings", "-p", "no:unraisableexception", "test_program.py"], plugins=[Count()])
    finally:
        sys.stdout, sys.stderr, builtins.input = keep[:3]
        if keep[3] is None: os.environ.pop("COLUMNS", None)
        else: os.environ["COLUMNS"] = keep[3]
        os.remove(os.path.join(box, "test_program.py"))
    return count["passed"], count["failed"], out.getvalue().strip() + "\n"

def lint(src):
    """Style and simple mistakes, as flake8 finds them: a list of [line, message]."""
    import ast, pycodestyle, pyflakes.checker
    found = []
    try: tree = ast.parse(src)
    except SyntaxError as e: return [[e.lineno or 1, "Python cannot read this line: " + e.msg]]
    for m in pyflakes.checker.Checker(tree, FILE).messages: found.append([m.lineno, m.message % m.message_args])
    class Report(pycodestyle.BaseReport):
        def error(self, line, offset, text, check):
            if not self._ignore_code(text[:4]): found.append([line, text])
    guide = pycodestyle.StyleGuide(max_line_length=88, ignore=["E203", "W291", "W292", "W391", "W503", "W504"], reporter=Report)
    guide.input_file(FILE, lines=src.splitlines(keepends=True))
    return sorted(found, key=lambda f: f[0])

def tidy(src, mode):
    if mode == "lint": return json.dumps(lint(src))
    import black
    try: return json.dumps({"code": black.format_str(src, mode=black.Mode())})
    except Exception as e: return json.dumps({"error": str(e).splitlines()[0]})

# ---------- a small browser for Flask and FastAPI apps ----------
SITE = None      # the app from the last run, with its folder, so that its database lives on between visits

def close_site():
    global SITE
    if SITE: shutil.rmtree(SITE["box"], ignore_errors=True)
    SITE = None

def find_app(ns):
    kinds = tuple(getattr(sys.modules[m], c) for m, c in (("flask", "Flask"), ("fastapi", "FastAPI")) if m in sys.modules)
    return next((v for v in list(ns.values()) if isinstance(v, kinds)), None) if kinds else None

def is_api(app): return "fastapi" in sys.modules and isinstance(app, sys.modules["fastapi"].FastAPI)

def client(app):
    if is_api(app): return sys.modules["starlette.testclient"].TestClient(app)
    app.logger.disabled = True
    return app.test_client()

def browse(method, path, form):
    io_, problem = IO([]), []
    if not SITE: return json.dumps({"gone": True})
    def note(sender, exception, **k): problem.append(exception)
    old = sys.stdout, sys.stderr, builtins.input
    sys.stdout = sys.stderr = io_; builtins.input = io_.input
    r, body = {"error": None}, {}
    for k, v in json.loads(form): body.setdefault(k, []).append(v)
    try:
        if is_api(SITE["app"]):
            with inside(SITE["box"]): answer = SITE["client"].request(method, path, data=body if method == "POST" else None)
            kind = answer.headers.get("content-type", "").split(";")[0]
            r.update(status=f"{answer.status_code} {answer.reason_phrase}", type=kind, text=answer.text, path=answer.url.raw_path.decode(), hops=[h.status_code for h in answer.history])
        else:
          import flask
          with inside(SITE["box"]), flask.got_request_exception.connected_to(note, SITE["app"]):
            answer = SITE["client"].open(path, method=method, data=body if method == "POST" else None, follow_redirects=True)
            r.update(status=answer.status, type=answer.mimetype, text=answer.get_data(as_text=True) if answer.mimetype.startswith("text/") or answer.is_json or "svg" in answer.mimetype else "",
                path=answer.request.full_path.rstrip("?"), hops=[h.status_code for h in answer.history])
    except (Exception, NeedInput, TooMuch) as e: problem.append(e)
    finally: sys.stdout, sys.stderr, builtins.input = old
    if problem: r["error"] = explain(problem[0])
    r["parts"] = io_.dump()
    return json.dumps(r)

def execute(src, io_, box, seed=0, name="__main__", steps=None):
    """Run src with io_ as its screen and keyboard. Returns (namespace, exception or None)."""
    global SKIPPED
    SKIPPED = 0.0; fresh_charts()
    if "numpy" in sys.modules: sys.modules["numpy"].random.seed(seed)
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

def pictures(box):
    """The charts that a program drew and the .svg and .png files that it wrote, so that the page can show them."""
    import base64
    found = []
    def add(name, data): 
        if len(found) < 6: found.append([name, data if isinstance(data, str) else base64.b64encode(data).decode()])
    for i, f in enumerate(figures()):
        out = io.StringIO(); f.savefig(out, format="svg", bbox_inches="tight")
        if len(out.getvalue()) < 400000: add(f"Chart {i + 1}", out.getvalue())
        else: big = io.BytesIO(); f.savefig(big, format="png", dpi=130, bbox_inches="tight"); add(f"Chart {i + 1}", big.getvalue())
    for folder, _, names in os.walk(box):
        for n in sorted(names):
            path = os.path.join(folder, n)
            if n.endswith((".svg", ".png")) and os.path.getsize(path) < 2000000:
                with open(path, "rb") as f: data = f.read()
                add(os.path.relpath(path, box), data.decode("utf-8", "replace") if n.endswith(".svg") else data)
    return found

def go(src, inputs, seed, mode, on_need, files="{}"):
    global SITE
    close_site()
    io_ = IO(json.loads(inputs), on_need)
    steps = [] if mode == "trace" else None
    box, app, shown = tempfile.mkdtemp(), None, []
    try:
        put(box, json.loads(files))
        ns, err = execute(src, io_, box, seed, steps=steps)
        if steps is None and err is None and not io_.need:
            app = find_app(ns)
            if re.search(r"^(import|from) pytest\b", src, re.M) and re.search(r"^ *def test_", src, re.M):
                io_.parts.append(("o", [("\n" if io_.parts else "") + "$ pytest\n" + run_tests(src, box)[2]]))
        shown = pictures(box)
    finally:
        if not app: shutil.rmtree(box, ignore_errors=True)
    if app: SITE = {"app": app, "client": client(app), "box": box}
    r = {"parts": io_.dump(), "need": io_.need, "error": None, "steps": steps, "cut": None, "site": bool(app), "pictures": shown}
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
    close_site()
    given, box = json.loads(files), None      # each check gets a fresh folder, shared by everything it runs
    def tests(extra=""):
        r = Result(); r.passed, r.failed, r.out = run_tests(src, box, extra)
        return r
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
        r.took = SKIPPED                       # how long it slept or waited, in seconds
        r.axes = [a for f in figures() for a in f.axes]
        def call(fn, *args, inputs=()):
            f = ns.get(fn)
            if not callable(f): raise CheckFail(f"I could not find a function called {fn}.")
            global SKIPPED
            io2, old, err, c = IO(inputs), (sys.stdout, builtins.input), None, Result()
            sys.stdout, builtins.input = io2, io2.input
            SKIPPED = 0.0; fresh_charts()
            try:
                with inside(box): c.value = f(*args)
            except (Exception, NeedInput, TooMuch) as e: err = e
            finally: sys.stdout, builtins.input = old
            fail_if(io2, err, f"{fn}({', '.join(map(repr, args))})")
            c.out, c.took = io2.text("o"), SKIPPED
            c.axes = [a for f in figures() for a in f.axes]
            return c
        r.call = call
        def web():
            """A new visitor to their Flask app: v.get("/"), v.post("/", data={...}) or json={...}, and so on."""
            app = find_app(ns)
            if app is None: raise CheckFail("I could not find the app. Keep the line that makes it, such as app = Flask(__name__) or app = FastAPI().")
            app.testing = True                 # so that an error in a view reaches this check
            visitor, v = client(app), Result()
            if is_api(app): visitor.open = lambda path, method, **k: visitor.request(method, path, **k)
            def ask(method):
                def visit(path, **k):
                    io3, old, err = IO([]), (sys.stdout, builtins.input), None
                    sys.stdout, builtins.input = io3, io3.input
                    try:
                        with inside(box): return visitor.open(path, method=method, **k)
                    except (Exception, NeedInput, TooMuch) as e: err = e
                    finally: sys.stdout, builtins.input = old
                    fail_if(io3, err, f"{method} {path}")
                return visit
            for m in ("get", "post", "put", "patch", "delete"): setattr(v, m, ask(m.upper()))
            return v
        r.web = web
        return r
    results = []
    for label, code in json.loads(checks):
        box = tempfile.mkdtemp(); put(box, given)
        try:
            exec(code, {"run": run, "read": read, "tests": tests, "lint": lambda: lint(src), "source": src, "folder": box})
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
const have = new Set();
const fetchPacks = async names => {
  const missing = names.filter(n => !have.has(n));
  const texts = await Promise.all(missing.map(async n => { const r = await fetch("${PYODIDE}packages/" + n + ".json"); if (!r.ok) throw new Error("the package " + n + " is missing"); return r.text(); }));
  texts.forEach(t => py.globals.get("unpack")(t));
  py.globals.get("warm")(JSON.stringify(missing));
  missing.forEach(n => have.add(n));
};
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
    if (d.packs.some(n => !have.has(n))) { postMessage({ id: d.id, packs: true }); await fetchPacks(d.packs); postMessage({ id: d.id, go: true }); }
    const text = d.mode === "lint" || d.mode === "format" ? py.globals.get("tidy")(d.src, d.mode)
      : d.mode === "browse" ? py.globals.get("browse")(d.method, d.path, JSON.stringify(d.form))
      : d.mode === "check"
      ? py.globals.get("check")(d.src, JSON.stringify(d.checks), JSON.stringify(d.files || {}))
      : py.globals.get("go")(d.src, JSON.stringify(d.inputs), d.seed, d.mode, parts => postMessage({ id: d.id, need: JSON.parse(parts) }), JSON.stringify(d.files || {}));
    postMessage({ id: d.id, result: JSON.parse(text) });
  } catch (e) { postMessage({ id: d.id, crash: String(e.message || e).slice(-400) }); }
};`;

// Which packages a job needs. They are fetched the first time only, because most lessons do without.
const USES = { flask: "flask|werkzeug|jinja2|markupsafe", numpy: "numpy|pandas|matplotlib|seaborn|scipy|sklearn|cv2", pandas: "pandas|seaborn", charts: "matplotlib|seaborn", learn: "scipy|sklearn", soup: "bs4", api: "fastapi|starlette|pydantic|httpx|uvicorn", vision: "cv2", duckdb: "duckdb", pytest: "pytest" };
const packsFor = ({ mode, src = "", files, checks }) => {
  const tests = (checks || []).map(c => c[1]).join("\n");
  const py = [src, tests, ...Object.entries(files || {}).filter(([n]) => n.endsWith(".py")).map(f => f[1])].join("\n");
  const packs = Object.keys(USES).filter(k => new RegExp(`^\\s*(from\\s+|import\\s+([\\w. ]+,\\s*)*)(${USES[k]})\\b`, "m").test(py));
  if (mode === "browse" && !packs.includes("flask") && !packs.includes("api")) packs.push("flask");
  if (/\btests\(/.test(tests) && !packs.includes("pytest")) packs.push("pytest");
  if (mode === "lint" || mode === "format" || /\blint\(/.test(tests)) packs.push("style");
  return packs.length ? ["shared", ...packs] : [];
};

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
        else if (d.packs) { clearTimeout(this.job.timer); this.job.waiting?.(); }
        else if (d.go) this.clock();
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
      this.clock();
      const { waiting, ...plain } = job;
      this.worker.postMessage({ ...plain, packs: packsFor(job), id: this.job.id });
    });
  },
  clock() { clearTimeout(this.job.timer); this.job.timer = setTimeout(() => this.stop("slow"), 8000); }
};
