# PolishUp Live evaluation

## Managed browser checks

Run `node --test --test-concurrency=1 evals/live/*.test.mjs` from the repository after installing dependencies. The tests select a desktop browser automatically. Set `POLISHUP_TEST_BROWSER` to `chrome`, `edge`, `chromium`, `firefox` or `webkit` to require a specific browser. For Playwright builds, use the same browser cache for installation and testing. The audit test scripts the replies and checks localization on a scaled mobile page. The task test measures the four example prompts and actual Live payloads in UTF-8 bytes. It verifies the approved target, preview and unaffected sibling against an independently rendered reference. It does not run a model, estimate tokens or time human work.

For a participant trial run `node evals/live/trial.mjs checkout A`. Substitute `pricing`, `plans` or `order` for the audit pages and `B` for alternate wording. The command creates one temporary HTML file and prints its local URL. Only that file is served. Reload after editing. Ctrl+C stops the server and preserves the file for review. Use a fresh process per attempt.

The agent test exercises a scripted handoff over local IPC, edits a temporary checkout outside the runtime and detects a mobile-only regression. The editor test exercises the visible controls. Both use disposable local pages.

## Earlier checkout probe

The original checkout tests cover reversible gap edits, a trusted handoff and verification after reload. Use the separate probe below only to reproduce that experiment with the supplied synthetic fixture.

### Run outside the repository

From the repository root in PowerShell, use an installed Edge or set `$env:PROBE_BROWSER = 'chrome'`. Use a fresh private directory for each run. Do not share the session file.

```powershell
$probe = New-Item -ItemType Directory -Path (Join-Path ([IO.Path]::GetTempPath()) ("PolishUp Live " + [guid]::NewGuid()))
Copy-Item evals/live/live.mjs, evals/live/checkout.mjs, evals/live/overlay.mjs, evals/live/smoke.mjs, evals/live/package*.json, evals/fixtures/checkout.html -Destination $probe.FullName
Set-Location -LiteralPath $probe.FullName
npm ci --ignore-scripts --no-audit --no-fund --cache ./install-cache
if ($LASTEXITCODE) { throw 'Install failed' }
Rename-Item -LiteralPath ./install-cache -NewName unused-cache
$probe.FullName
node live.mjs smoke
```

The probe creates `project.html` from the copied fixture with a second matching control. Smoke checks selection, drag history, discard, invalid input, a child frame, unauthorized requests and a superseded draft. It leaves a 12px payment preview in the isolated browser. PASS and Ready mean the preview is ready for the next steps. The source edit is still pending.

For manual interaction use `node live.mjs start` instead of smoke. Choose Select before picking either payment button. Change Gap, then Send draft. The first terminal owns the session. To test survival after the launcher exits, substitute the following for the foreground command.

```powershell
Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'live.mjs','smoke' -WorkingDirectory $probe.FullName -WindowStyle Hidden -RedirectStandardOutput "$probe/log.txt" -RedirectStandardError "$probe/err.txt"
```

### Test the CLI-managed driver

After a personal installation from the current build, use `node cli/index.mjs live status` to find the offline launcher. Run its printed check first. In a fresh probe directory, copy `live-runtime.mjs`, `live-session.mjs`, `live-agent.mjs`, `live-editor.mjs`, `live-verification.mjs` and `live.css` from the same installed launcher directory alongside the probe scripts and checkout fixture. The launcher reads all six files to identify its revision. Skip npm ci and the cache step. Run `node live.mjs smoke --managed` to use the shared driver, automatic browser selection and session lease. The ordinary probe can still run independently.

### Apply one edit through the harness

In the coding harness, work in the printed temporary directory. Run each step separately. The draft ID identifies one revision. Keep the session credential private.

1. Run `node live.mjs wait`. Reconnecting returns the same draft until superseded. An empty wait returns Paused after five seconds.
2. Inspect `project.html` and the requested scope. Show the user the proposed change in the trusted harness. After confirmation, run `node live.mjs approve <draft-id>`. This locks the current preview and checks the file type and contents. It does not edit source.
3. Recheck the file for concurrent changes. Use the agent's ordinary editing tool to insert exactly the printed rule immediately before the closing style tag, with two leading spaces and LF endings. Preserve all other bytes. For smoke the line is `  #payment > p:first-child { margin-bottom: 12px }`. Stop on conflicts.
4. Run `node live.mjs verify <draft-id>`. Expect JSON with `status` set to `verified`, `overlayRemoved` true and matching approved and final measurements. The full reload ends editing. A rejected diff remains on disk for inspection. Never retry a write blindly.
5. Run `node live.mjs stop` after success or failure. Start each new trial in a fresh directory.

For negative checks, repeat approval or verification and expect exit code 1. In separate trials, change the generated file before approval or add an unrelated change alongside the requested rule. Expect rejection without overwriting the edit.

Exit through stop or close the managed window. The prototype also expires after five minutes and stops on main-frame navigation. Confirm the session file disappears and the process exits before removing the disposable directory. A crash can leave files behind. Never reuse a stale session file.

### Interpretation

The page can propose or invalidate a draft. Only the harness edits the disposable source. Any local process with the session credentials can act as a client. The probe checks the exact CSS addition for this fixture, so even equivalent formatting changes fail. It does not authenticate a human, guarantee survival across a host restart or establish universal DOM support.
