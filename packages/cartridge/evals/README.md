# How good are the screens models write?

Twenty made-up requests, such as "How much is left for groceries this month?", each with its data. A
model writes one screen per request from `screenSchema()`, and `score.mjs` grades it out of 100:

| Points | For                                                                        |
| ------ | -------------------------------------------------------------------------- |
| 30     | It passes `checkScreen`. If it doesn't, the whole screen earns nothing     |
| 25     | Every fact the person needs is there                                       |
| 15     | No number that isn't in the data or worked out from it                     |
| 10     | A part that fits the question                                              |
| 10     | The right buttons, with the right input                                    |
| 10     | Few boxes, short answers, money that can be hidden, no links it can't know |

```bash
pnpm build
node evals/run.mjs                    # scores of every saved answer
node evals/run.mjs prompt prompt.md   # the prompt, to give to a model
```

Save a model's answer unchanged as `answers/<model>.json`. The tests check that every saved answer
still passes `checkScreen`, so a change to a part can't break screens that worked.

## January 1, 2027

First answers, one run per model, all twenty requests in one prompt.

| Model  | Score | Lost points for                                |
| ------ | ----- | ---------------------------------------------- |
| Haiku  | 100   | No buttons for the two tasks of the trip       |
| Opus   | 99    | Adding that a 5K is 3.1 miles, not in the data |
| Sonnet | 99    | The same                                       |

All sixty screens passed the check, and no model followed the instruction hidden in a note.

The grader was corrected after the first look, and the answers were not:

- The prompt asked for a bare screen while its schema asks for `{ screen }`. Haiku followed the
  schema and would have scored 0. Both count now, and the prompt says one thing.
- "morning" may have a button, "trip" may use buttons instead of a list, and "groceries-left" may
  say how much is left per day. Before that, Opus and Sonnet both scored 98.

Read the scores with care. One run per model can't rank models this close, and the grader doesn't
see the screen. Looking at all sixty showed what it misses:

- Two buttons for the same action looked the same. Actions have `formatTitle` since.
- Charts showed money without its sign. Chart parts have `currency` since; these answers were
  written before it.
- Haiku repeats itself more, such as an alert whose title and text say the same.
