# Contributing

Thank you for wanting to help. Fixing a typo is as welcome as writing a lesson.

## Run it

You need Python 3 and Node.js 22 or newer.

```
npm install
npm start      # then open http://localhost:8000
npm test
```

There is no build step. Edit a file, reload the page.

## Good first contributions

- A sentence that confused you while learning. Open an issue and say where you got stuck.
- A clearer hint, or a check that gives a more helpful message.
- A correct solution that a check refuses. Please paste the code.

For a new lesson, project or feature, open an issue first, so that nobody does the work twice.

## Write a lesson

Lessons are plain JavaScript objects. `course.js` explains the fields, and the easiest start is to copy a lesson that is close to yours.

- One idea per lesson, explained in three short paragraphs. Say why before how.
- Every exercise needs a starter, a solution, a hint and checks. The starter must not pass.
- A check that fails should tell the learner what it tried, what it expected and what it got.
- Accept every correct answer, not just yours.
- Use plain words and short sentences. Many readers do not have English as their first language.

Never change the id of an existing lesson or exercise, or the order of its quiz questions. People's saved progress depends on them. Add new quiz questions at the end.

## Send a change

1. Fork the repository and make a branch.
2. Run `npm test`. It checks every solution and starter.
3. Open a pull request that says what changed and why. A screenshot helps when it is something you can see.

Be kind in reviews and issues. Everyone here is learning.

By contributing, you agree that your work is shared under the [MIT licence](LICENSE).
