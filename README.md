# Python learning path

A static web app: no build step and no server code. Serve this folder with any web server (`python3 -m http.server`) and open it.

- `course.js`, `course-2.js`, `projects.js`: lessons, exercises, checks, quizzes, projects and the roadmap. Add content here, and keep existing ids: saved progress uses them.
- `python.js`: runs learners' code in a worker with Pyodide, records steps, runs checks.
- `app.js`, `style.css`, `index.html`: the pages, editor, step-through view, progress and badges.
- `pyodide/`: Pyodide 314.0.7 (MPL-2.0, https://pyodide.org). `stdlib.json` is its `python_stdlib.zip` unpacked as plain text, because the artifact host does not serve zip files.

Progress is kept in the browser, and in the viewer's private `data/users/<id>/progress` document when published as an artifact with the `db` and `user` capabilities.

## Tests

`npm install`, then `npm test`. It runs every exercise solution, starter and example through the same Python code the app uses.

## Licences

`pyodide/` holds third-party code: Pyodide (MPL-2.0) and the Python standard library (PSF licence).
