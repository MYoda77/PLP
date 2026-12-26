// A small pretend Git for the practice terminal. It keeps files, a staging area, commits, branches and one remote.
// Setup: { files: {name: text}, commits: ["message", ...] or null for no repository, remote: ["message", ...],
//          story: ["git switch -c idea", ...]   commands that have run before the learner arrives,
//          upstream: ["message", ...]   the project that this one was forked from, with commits that you do not have,
//          review: { who, wants: "file", ask: "text" }   a teammate who approves a pull request once that file is in it }
class Git {
  constructor({ files = {}, commits = null, remote = null, story = [], review = null, upstream = null } = {}) {
    this.work = { ...files }; this.index = {}; this.commits = {}; this.branches = {}; this.head = "main";
    this.repo = false; this.remote = null; this.n = 0; this.seen = {}; this.clones = remote && !commits ? remote : null;
    this.merging = null; this.pr = null; this.review = review;
    if (commits) {
      this.repo = true;
      commits.forEach((msg, i) => { if (!i) this.index = { ...files }; this.make(msg); });
      if (remote) {
        this.remote = { url: "https://github.com/you/project.git", main: this.tip() }; this.seen.main = this.tip();
        for (const m of remote) this.remote.main = this.team(m, this.remote.main);
      }
    }
    if (upstream) { let c = this.tip(); for (const m of upstream) c = this.team(m, c); this.far = { main: c, url: null, seen: null }; }
    story.forEach(c => this.run(c));
  }
  id() { this.n++; let h = 2166136261; for (const c of "commit" + this.n) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507) ^ (h >>> 13); return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7); }
  tip(b = this.head) { return this.branches[b] || null; }
  tree(c = this.tip()) { return c ? this.commits[c].files : {}; }
  make(msg, extra = null) { const id = this.id(); this.commits[id] = { id, msg, parents: [this.tip(), extra].filter(Boolean), files: { ...this.index } }; this.branches[this.head] = id; return id; }
  // a commit by a teammate, on top of `parent`: it adds one file
  team(msg, parent) { const id = this.id(); this.commits[id] = { id, msg, parents: parent ? [parent] : [], files: { ...this.tree(parent), [`team-${Object.keys(this.commits).length}.txt`]: msg + "\n" } }; return id; }
  past(c) { const out = [], todo = [c].filter(Boolean); while (todo.length) { const x = todo.shift(); if (!out.includes(x)) { out.push(x); todo.push(...this.commits[x].parents); } } return out; }
  changes() {
    const tree = this.tree(), names = [...new Set([...Object.keys(tree), ...Object.keys(this.index), ...Object.keys(this.work)])].sort();
    const kind = (a, b, n) => a[n] === b[n] ? "" : a[n] === undefined ? "new file" : b[n] === undefined ? "deleted" : "modified";
    return {
      staged: names.map(n => [kind(tree, this.index, n), n]).filter(x => x[0]),
      unstaged: names.filter(n => this.index[n] !== undefined).map(n => [kind(this.index, this.work, n), n]).filter(x => x[0]),
      untracked: names.filter(n => this.index[n] === undefined && this.work[n] !== undefined)
    };
  }
  get clean() { const c = this.changes(); return this.repo && !c.staged.length && !c.unstaged.length && !c.untracked.length; }
  // facts for checking tasks
  messages(b = this.head) { return this.past(this.tip(b)).map(c => this.commits[c].msg); }
  has(file, b = this.head) { return this.tree(this.tip(b))[file] !== undefined; }

  run(line) {
    line = line.trim();
    const words = [...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m => m[1] ?? m[2] ?? m[3]);
    if (!words.length) return "";
    const [cmd, ...a] = words;
    if (cmd === "git") return this.git(a);
    if (cmd === "gh") return this.gh(a);
    if (cmd === "ls") return Object.keys(this.work).sort().join("  ");
    if (cmd === "cat") return !a[0] ? "Usage: cat FILE" : this.work[a[0]] === undefined ? `cat: ${a[0]}: No such file` : this.work[a[0]].trimEnd();
    if (cmd === "rm") { if (this.work[a[0]] === undefined) return `rm: ${a[0] || ""}: No such file`; delete this.work[a[0]]; return ""; }
    if (cmd === "echo") {
      const to = line.match(/^echo\s+(.*?)\s*(>>?)\s*(\S+)$/);
      if (!to) return a.join(" ");
      const text = to[1].replace(/^(["'])(.*)\1$/, "$2") + "\n";
      this.work[to[3]] = (to[2] === ">>" ? this.work[to[3]] || "" : "") + text;
      return "";
    }
    if (cmd === "help") return "Here you can use: ls, cat FILE, rm FILE, echo \"text\" >> FILE, and git with\ninit, clone, status, add, restore, commit, log, diff, branch, switch, merge, remote, fetch, push, pull.\nThe tool from GitHub works too: gh pr create, gh pr view, gh pr merge.";
    return `${cmd}: command not found. Type help to see what works here.`;
  }
  git([sub, ...a]) {
    if (!sub) return "Usage: git COMMAND. Type help to see which ones work here.";
    if (sub === "init") { if (this.repo) return "This is a Git repository already."; this.repo = true; return "Initialized empty Git repository"; }
    if (sub === "clone") {
      if (!this.clones || !a[0]) return a[0] ? "fatal: repository not found" : "Usage: git clone ADDRESS";
      if (this.repo) return "fatal: you are inside a repository already";
      let c = null; for (const m of this.clones) c = this.team(m, c);
      this.repo = true; this.branches.main = c; this.remote = { url: a[0], main: c }; this.seen.main = c;
      this.index = { ...this.tree() }; this.work = { ...this.index };
      return `Cloning into the current folder...\ndone. ${this.clones.length} commits.\n(The real command makes a new folder, and you would cd into it.)`;
    }
    if (!this.repo) return "fatal: not a git repository. Run git init first.";
    const f = this["do_" + sub.replace(/-/g, "_")];
    return f ? f.call(this, a) : `git: '${sub}' does not work in this practice terminal. Type help to see what does.`;
  }
  do_status() {
    const { staged, unstaged, untracked } = this.changes(), out = [`On branch ${this.head}`];
    const r = this.remote?.[this.head], mine = this.tip();
    if (this.seen[this.head] && r) { const s = this.seen[this.head], ahead = this.past(mine).filter(c => !this.past(s).includes(c)).length; if (ahead) out.push(`Your branch is ahead of 'origin/${this.head}' by ${ahead} commit${ahead > 1 ? "s" : ""}.`); }
    if (this.merging) out.push("You are in the middle of a merge. Fix the conflicts, git add the files, then git commit.");
    if (!mine) out.push("No commits yet");
    if (staged.length) out.push("Changes to be committed:", ...staged.map(([k, n]) => `    ${k}: ${n}`));
    if (unstaged.length) out.push("Changes not staged for commit:", ...unstaged.map(([k, n]) => `    ${k}: ${n}`));
    if (untracked.length) out.push("Untracked files:", ...untracked.map(n => "    " + n));
    if (!staged.length) out.push(unstaged.length || untracked.length ? "nothing added to commit yet (use git add)" : "nothing to commit, working tree clean");
    return out.join("\n");
  }
  do_add(a) {
    if (!a.length) return "Nothing specified, nothing added. Name a file, or use a dot for everything.";
    const all = a.includes(".") || a.includes("-A"), names = all ? [...new Set([...Object.keys(this.work), ...Object.keys(this.index)])] : a;
    for (const n of names) {
      if (this.work[n] === undefined && this.index[n] === undefined) return `fatal: pathspec '${n}' did not match any files`;
      if (this.work[n] === undefined) delete this.index[n]; else this.index[n] = this.work[n];
      this.merging?.added.add(n);
    }
    return "";
  }
  do_restore(a) {
    const staged = a.includes("--staged"), names = a.filter(x => x !== "--staged"), out = [];
    if (!names.length) return "Name the file to restore.";
    for (const n of names) {
      const from = staged ? this.tree() : this.index, to = staged ? this.index : this.work;
      if (!staged && from[n] === undefined || staged && this.index[n] === undefined && from[n] === undefined) out.push(`error: pathspec '${n}' did not match any file known to git`);
      else if (from[n] === undefined) delete to[n]; else to[n] = from[n];
    }
    return out.join("\n");
  }
  do_commit(a) {
    const i = a.findIndex(x => /^-a?m$/.test(x));
    if (i < 0 || !a[i + 1]) return "Give the commit a message: git commit -m \"What you changed\"";
    if (a[i] === "-am" || a.includes("-a")) for (const [k, n] of this.changes().unstaged) if (k === "deleted") delete this.index[n]; else this.index[n] = this.work[n];
    const open = this.merging && this.merging.files.filter(f => /^(<{7}|={7}|>{7})/m.test(this.index[f] || "") || this.merging.open.has(f) && !this.merging.added.has(f));
    if (open?.length) return `error: ${open.join(", ")} still has a conflict. Fix it, then use git add.`;
    if (this.merging) { const id = this.make(a[i + 1], this.merging.from); this.merging = null; return `[${this.head} ${id}] ${a[i + 1]}`; }
    const n = this.changes().staged.length;
    if (!n) return this.do_status();
    const id = this.make(a[i + 1]);
    return `[${this.head} ${id}] ${a[i + 1]}\n ${n} file${n > 1 ? "s" : ""} changed`;
  }
  do_log(a) {
    if (!this.tip()) return `fatal: your current branch '${this.head}' does not have any commits yet`;
    const tag = c => { const t = Object.keys(this.branches).filter(b => this.branches[b] === c).map(b => b === this.head ? "HEAD -> " + b : b); for (const b in this.seen) if (this.seen[b] === c) t.push("origin/" + b); if (this.far?.seen === c) t.push("upstream/main"); return t.length ? ` (${t.join(", ")})` : ""; };
    const list = this.past(this.tip()).map(c => this.commits[c]);
    return list.map(c => a.includes("--oneline") ? `${c.id}${tag(c.id)} ${c.msg}` : `commit ${c.id}${tag(c.id)}\n\n    ${c.msg}\n`).join("\n").trimEnd();
  }
  do_diff(a) {
    const staged = a.includes("--staged"), from = staged ? this.tree() : this.index, to = staged ? this.index : this.work, out = [];
    for (const n of Object.keys(staged ? to : from)) {
      if (from[n] === to[n]) continue;
      const x = (from[n] || "").split("\n").slice(0, -1), y = (to[n] || "").split("\n").slice(0, -1);
      out.push(n, ...x.filter(l => !y.includes(l)).map(l => "- " + l), ...y.filter(l => !x.includes(l)).map(l => "+ " + l));
    }
    return out.join("\n");
  }
  do_branch(a) {
    if (!a.length) return Object.keys(this.branches).sort().map(b => (b === this.head ? "* " : "  ") + b).join("\n");
    if (a[0] === "-d" || a[0] === "-D") {
      const b = a[1];
      if (b === this.head) return `error: cannot delete branch '${b}' while you are on it`;
      if (!this.branches[b]) return `error: branch '${b || ""}' not found`;
      if (a[0] === "-d" && !this.past(this.tip()).includes(this.branches[b])) return `error: the branch '${b}' is not fully merged`;
      delete this.branches[b]; return `Deleted branch ${b}.`;
    }
    if (this.branches[a[0]]) return `fatal: a branch named '${a[0]}' already exists`;
    if (!this.tip()) return "fatal: make a first commit before you branch";
    this.branches[a[0]] = this.tip(); return "";
  }
  do_switch(a) {
    const fresh = a[0] === "-c", b = fresh ? a[1] : a[0];
    if (!b) return "Name the branch to switch to.";
    if (fresh) { const e = this.do_branch([b]); if (e) return e; this.head = b; return `Switched to a new branch '${b}'`; }
    if (!this.branches[b]) return `fatal: invalid reference: ${b}`;
    if (b === this.head) return `Already on '${b}'`;
    if (this.merging) return "error: finish the merge first, or give up with git merge --abort.";
    const c = this.changes();
    if (c.staged.length || c.unstaged.length) return "error: you have changes that are not committed. Commit them before you switch.";
    this.move(this.branches[b]); this.head = b; return `Switched to branch '${b}'`;
  }
  do_checkout(a) { return this.do_switch(a[0] === "-b" ? ["-c", a[1]] : a); }
  // makes the folder match commit c, and leaves untracked files alone
  move(c) { const next = this.tree(c); for (const n in this.index) if (next[n] === undefined) delete this.work[n]; Object.assign(this.work, next); this.index = { ...next }; }
  join(c, msg) {
    const mine = this.tip(), past = this.past(mine);
    if (past.includes(c)) return "Already up to date.";
    if (this.past(c).includes(mine)) { this.move(c); this.branches[this.head] = c; return "Fast-forward"; }
    const base = this.tree(this.past(c).find(x => past.includes(x))), A = this.tree(mine), B = this.tree(c), out = {}, clash = [];
    for (const n of new Set([...Object.keys(A), ...Object.keys(B)])) {
      if (A[n] === B[n] || B[n] === base[n]) { if (A[n] !== undefined) out[n] = A[n]; }
      else if (A[n] === base[n]) { if (B[n] !== undefined) out[n] = B[n]; }
      else { clash.push(n); out[n] = Git.mark(A[n] ?? "", B[n] ?? "", msg.match(/'(.*)'/)[1]); }
    }
    const keep = { ...this.work };
    for (const n in this.index) if (out[n] === undefined) delete keep[n];
    this.work = { ...keep, ...out }; this.index = out;
    if (clash.length) {
      for (const n of clash) if (A[n] === undefined) delete this.index[n]; else this.index[n] = A[n];
      this.merging = { from: c, files: clash, open: new Set(clash), added: new Set() };
      return `${clash.map(n => `CONFLICT (content): Merge conflict in ${n}`).join("\n")}\nAutomatic merge failed; fix conflicts and then commit the result.`;
    }
    this.make(msg, c);
    return "Merge made by the 'ort' strategy.";
  }
  // both versions of the lines that differ, between the marks that real Git uses
  static mark(a, b, theirs) {
    const x = a.split("\n"), y = b.split("\n"); let i = 0, j = 0;
    while (i < x.length - 1 && i < y.length - 1 && x[i] === y[i]) i++;
    while (j < x.length - i && j < y.length - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++;
    return [...x.slice(0, i), "<<<<<<< HEAD", ...x.slice(i, x.length - j), "=======", ...y.slice(i, y.length - j), ">>>>>>> " + theirs, ...x.slice(x.length - j)].join("\n");
  }
  do_merge(a) {
    if (a[0] === "--abort") { if (!this.merging) return "fatal: there is no merge to abort"; this.merging = null; this.index = { ...this.tree() }; Object.assign(this.work, this.index); return ""; }
    if (this.merging) return "error: you are in the middle of a merge already.";
    const from = this.branches[a[0]] || (a[0] === "upstream/main" ? this.far?.seen : a[0]?.startsWith("origin/") ? this.seen[a[0].slice(7)] : null);
    if (!from) return `merge: ${a[0] || ""} - not something we can merge`;
    const c = this.changes(); if (c.staged.length || c.unstaged.length) return "error: commit your changes before you merge.";
    return this.join(from, `Merge branch '${a[0]}'`);
  }
  do_remote(a) {
    if (a[0] === "add" && a[1] === "upstream" && this.far) { if (!a[2]) return "Usage: git remote add upstream ADDRESS"; if (this.far.url) return "error: remote upstream already exists."; this.far.url = a[2]; return ""; }
    if (a[0] === "add") { if (this.remote) return "error: remote origin already exists."; if (a[1] !== "origin" || !a[2]) return "Usage here: git remote add origin ADDRESS"; this.remote = { url: a[2] }; return ""; }
    return this.remote ? a[0] === "-v" ? `origin  ${this.remote.url} (fetch)\norigin  ${this.remote.url} (push)${this.far?.url ? `\nupstream  ${this.far.url} (fetch)` : ""}` : "origin" + (this.far?.url ? "\nupstream" : "") : "";
  }
  do_push(a) {
    if (!this.remote) return "fatal: no remote yet. Add one with git remote add origin ADDRESS";
    const up = a.includes("-u") || a.includes("--set-upstream"), rest = a.filter(x => !x.startsWith("-")), b = rest[1] || this.head;
    if (!this.branches[b]) return `error: there is no branch '${b}' with commits`;
    if (!this.seen[b] && !up) return `fatal: the branch ${b} has no upstream branch. Use\n\n    git push -u origin ${b}`;
    const there = this.remote[b];
    if (there === this.branches[b]) { this.seen[b] = there; return "Everything up-to-date"; }
    if (there && !this.past(this.branches[b]).includes(there)) return "! [rejected] The remote has commits that you do not have.\nhint: run git pull first, then push again.";
    this.remote[b] = this.seen[b] = this.branches[b]; return `To ${this.remote.url}\n   ${b} -> ${b}`;
  }
  do_fetch(a) {
    if (a[0] === "upstream") { if (!this.far?.url) return "fatal: 'upstream' does not appear to be a git repository. Add it with git remote add upstream ADDRESS"; this.far.seen = this.far.main; return `From ${this.far.url}\n   main -> upstream/main`; }
    if (!this.remote) return "fatal: no remote yet.";
    for (const b in this.remote) if (b !== "url") this.seen[b] = this.remote[b];
    return "";
  }
  gh([what, sub, ...a]) {
    if (what !== "pr") return "Here, gh knows: gh pr create --title \"...\", gh pr view, gh pr merge.";
    if (!this.remote) return "no remote yet: push your branch first";
    const p = this.pr;
    if (sub === "create") {
      const t = a.indexOf("--title"), title = t < 0 ? "" : a[t + 1];
      if (this.head === "main") return "You are on main. A pull request comes from another branch.";
      if (!this.remote[this.head]) return `GitHub does not know this branch yet. Push it first: git push -u origin ${this.head}`;
      if (p && p.state === "OPEN") return `There is an open pull request for ${p.branch} already. New pushes are added to it.`;
      if (!title) return "Give it a title: gh pr create --title \"What this changes\"";
      this.pr = { branch: this.head, title, state: "OPEN" }; return "https://github.com/you/project/pull/1";
    }
    if (!p) return "no pull requests found";
    const ok = !this.review || this.commits[this.remote[p.branch]].files[this.review.wants] !== undefined;
    if (sub === "view") return `${p.title}  #1\n${p.state}: ${p.branch} into main${this.review ? `\n\n${this.review.who}: ${this.review.ask}${ok ? `\n${this.review.who}: Thank you, approved!` : ""}` : ""}`;
    if (sub === "merge") {
      if (p.state === "MERGED") return "This pull request was merged already.";
      if (!ok) return `The review asks for changes. Read it with gh pr view.`;
      const id = this.id(), there = this.remote.main, from = this.remote[p.branch];
      this.commits[id] = { id, msg: `Merge pull request #1: ${p.title}`, parents: [there, from], files: { ...this.tree(there), ...this.tree(from) } };
      this.remote.main = id; p.state = "MERGED"; return "Merged pull request #1. It is on GitHub now. Your own main does not have it until you pull.";
    }
    return "Here, gh pr knows: create, view and merge.";
  }
  do_pull() {
    if (!this.remote) return "fatal: no remote yet.";
    const there = this.remote[this.head]; if (!there) return `There is no '${this.head}' on the remote yet.`;
    const c = this.changes(); if (c.staged.length || c.unstaged.length) return "error: commit your changes before you pull.";
    this.seen[this.head] = there; return this.join(there, `Merge branch '${this.head}' of origin`);
  }
}
