# Pharos Watch

A browser game that teaches SOC work. Plain HTML, CSS and JavaScript, with no build step and no server.

Play it: https://33hamza33.github.io/pharos-watch/

- 12 story cases in three shifts, two of them live attacks against a clock
- A new daily case, and endless random ones. Each can be an attack or harmless
- Challenge links: a friend gets the same case and your score to beat
- Look up addresses, call colleagues, and see every search in Splunk, KQL and ES|QL
- After a case, write the detection rule and test it for false alarms
- 70 rapid triage cards, a handbook, ranks, 27 badges and a printable practice record
- Hints and explanations in English and Arabic. No account, and it works offline after the first visit

## Files

- `cases/`: one file per story case, plus `extras.js` (handover notes, phone calls, look-ups and rules) and `triage.js` (cards).
- `js/gen.js`: builds the daily and random cases from a seed.
- `js/app.js`: the desk, the log viewer, scoring and the debrief.
- `js/lab.js`: the rule workshop. `js/play.js`: streaks, challenges and sharing. `js/game.js`: XP, ranks, badges and sound.
- `js/scene.js`: the lighthouse. `js/triage.js`: the timed mode. `js/handbook.js`: words, event numbers and ports.

## Add a case

1. Copy `cases/01-ssh.js` and give it a new `id`, `hour`, `title` and `shift` (1, 2 or 3). A shift has four cases.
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
