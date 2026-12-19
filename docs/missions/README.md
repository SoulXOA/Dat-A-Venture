# Mission design

Each mission is two JSON files, so mission text can be fixed without touching code (DECISIONS.md D7):

| File | What it holds | Who sees it |
| --- | --- | --- |
| `content/missions/mXX.json` | Title, Sarah's scenario, objective, explanation, sample data table, questions, hints | Sent to the player's browser |
| `content/answer-keys/mXX.json` | Correct answers, feedback for common wrong answers, the worked explanation | **Server only**, never sent to the browser |

To add a mission, copy `m02.json` in both folders, edit, then register it in `lib/content.ts` and `lib/server/answer-keys.ts`. Run `npm test`: it checks that every question has an answer key and that multiple-choice answers match the options.

## Question types

| `type` | Answer key fields | Notes |
| --- | --- | --- |
| `choice` | `correct` (option id), `wrongFeedback` per wrong option | Explain *why* each wrong option is wrong |
| `number` | `correct`, `tolerance` (e.g. 0.01 for money), `mistakes` | `$`, commas and spaces are ignored. List likely mistakes (the average instead of the total) with a tailored message |
| `text` | `accepted` (list) | Case and extra spaces are ignored |
| `sql` | `solution`, `ordered` (optional) | Mission also lists `tables`; question can have a `starter`. After adding or changing one, run `npm run data:expected`. For `ordered` questions, make sure there are no ties in the sort column at the LIMIT cut-off, or correct queries could come out in a different order |

SQL runs in the player's browser on SoulMart's data (`public/data/soulmart.sql`, made by `scripts/generate_soulmart.py`). Only the result is sent to the server, which compares it with the stored result of `solution`. Column names, column order and row order don't matter (unless `ordered: true`), so any correct query passes.

## Writing checklist
- The scenario is a request from Sarah, slightly vague like a real colleague.
- The explanation teaches the idea *before* the question needs it.
- Every question has a hint (shown after the first wrong try).
- Wrong-answer feedback explains the mistake; never just "wrong".
- Data is fictional, and nothing comes from a real workplace.
