# Python learning path

A static web app: no build step and no server code. Serve this folder with any web server (`python3 -m http.server`) and open it.

- `course.js`, `course-2.js`, `projects.js`: the Beginner level. `level-2.js`, `projects-2.js`: the Advanced beginner level. `level-3.js`, `projects-3.js`: the Intermediate level. `level-4.js`, `projects-4.js`: the Advanced level. `level-5.js`, `projects-5.js`: the Expert level. `level-6.js`: the first lessons of the AI foundations level.
- `notebooks/`: lessons that need PyTorch run in Google Colab. Edit the files in `notebooks/src/`, and run `python3 tools/notebooks.py` to make the notebooks and their solutions.
- `placement.js`: the questions of the placement test.
  Add content here. Keep existing ids and the order of quiz questions, because saved progress refers to them.
- `git.js`: the pretend Git behind the practice terminal.
- `python.js`: runs learners' code in a worker with Pyodide, records steps, runs checks.
- `app.js`, `style.css`, `index.html`: the pages, editor, step-through view, daily review, progress and badges.
- `pyodide/`: Pyodide 314.0.7 (MPL-2.0, https://pyodide.org). `stdlib.json` is its `python_stdlib.zip` unpacked as plain text, because the artifact host does not serve zip files.
- `pyodide/packages/`: Flask, pytest, Black, pyflakes, pycodestyle and what they need, in the same form. The page fetches them only when a program uses them. `tools/pack.py` lists the versions and builds the files. NumPy, pandas, Matplotlib, seaborn, SciPy, scikit-learn, Beautiful Soup, FastAPI, OpenCV and DuckDB are there too, built by `tools/pack_science.py` from the Pyodide release.
- Threads and asyncio run on a clock that jumps (see `python.js`): waiting costs no real time, and programs still measure the right times. Threads run one after another, so real race conditions cannot be shown.

Progress is kept in the browser, and in the viewer's private `data/users/<id>/progress` document when published as an artifact with the `db` and `user` capabilities. The Ask Claude button appears only there too, through the `sample` capability. Everything else works on any web host.

## Tests

`npm install`, then `npm test`. It runs every exercise solution, starter and example through the same Python code the app uses. `npm test -- 3` checks only level 3.

## Join in

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licences

The app and its course are under the [MIT licence](LICENSE).

`pyodide/` holds third-party code: Pyodide (MPL-2.0) and the Python standard library (PSF licence). The packages in `pyodide/packages/` keep their own licences, which are inside those files.
