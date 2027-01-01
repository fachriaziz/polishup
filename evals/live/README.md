# PolishUp Live evaluation

## Managed browser checks

Run `node --test --test-concurrency=1 evals/live/*.test.mjs` from the repository after installing dependencies. The tests select a desktop browser automatically. Set `POLISHUP_TEST_BROWSER` to `chrome`, `edge`, `chromium`, `firefox` or `webkit` to require a specific browser. For Playwright builds, use the same browser cache for installation and testing. The audit test scripts the replies and checks localization on a scaled mobile page. The task test measures the four example prompts and actual Live payloads in UTF-8 bytes. It verifies the approved target, preview and unaffected sibling against an independently rendered reference. It does not run a model, estimate tokens or time human work.

For a participant trial run `node evals/live/trial.mjs checkout A`. Substitute `pricing`, `plans` or `order` for the audit pages and `B` for alternate wording. The command creates one temporary HTML file and prints its local URL. Only that file is served. Reload after editing. Ctrl+C stops the server and preserves the file for review. Use a fresh process per attempt.

The agent test exercises a scripted handoff over local IPC, edits a temporary checkout outside the runtime and detects a mobile-only regression. The editor test exercises the visible controls. Both use disposable local pages.

## Trial results

Use Python 3 to prepare a local CSV for a trial. Replace 4 with the participant count. Record only observed results and leave missing values blank. The scorer reports missing data separately. Keep participant data outside the repository.

```sh
python evals/live/trial_score.py ../trial.csv --prepare 4
python evals/live/trial_score.py ../trial.csv
```
