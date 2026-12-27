# Pharos Watch

A browser game that teaches SOC work. Plain HTML, CSS and JavaScript, with no build step and no server.

- `cases/`: one file per case. This is where the training content lives.
- `js/app.js`: the desk, the log viewer, scoring and the debrief.
- `js/scene.js`: the lighthouse scene.
- `js/game.js`: XP, ranks, badges and sound.
- `js/triage.js` and `cases/triage.js`: the timed mode and its alert cards.

## Add a case

1. Copy `cases/01-ssh.js` and give it a new `id`, `hour`, `title` and `shift` (1 or 2). A shift has four cases.
2. Build `events`. Each one has `t` (seconds after the hour, 0 to 3599), `src`, a message `m` with `{field}` placeholders, and the values in `f`. Give a line an `id` if it is the answer to a question.
3. Write three or four `tasks`. The answer is a field and value (`f`, `v`) or a line (`line`). Use `no` to explain a likely wrong answer.
4. Set `verdict` to `attack` or `harmless`, and write the `actions`. Mark the right ones with `ok:1`.
5. Hints, notes and the `why` text are pairs: English first, then Arabic.
6. Add the file to the script list in `index.html`.

## Rules for a good case

- Every case needs at least one innocent thing that looks guilty.
- The answer must be provable from the logs alone.
- Use made-up companies, and only reserved addresses and domains: 10.x, 203.0.113.x, 198.51.100.x and `.example`.
- Solve it yourself with a friend watching before you publish it.
