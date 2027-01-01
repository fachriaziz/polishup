# Privacy

PolishUp is maintained by [fachriaziz](https://github.com/fachriaziz). The skill, installer and local checks have no PolishUp account, analytics service or publisher-operated backend.

## Your work

Your agent processes prompts, files and tool results under its own permissions and data policies. It may send context to a model provider or use network tools. Check the agent settings before sharing confidential material.

The standalone text and color scripts process supplied inputs locally. Results go to the terminal or, for a requested palette preview, to a file you choose. Terminal history, agent transcripts and preview files may persist until you remove them.

## Installation and updates

Guided setup and `status` read local installation records and may run `plugin list --json` and `plugin marketplace list --json` in installed host CLIs. Those CLIs follow their own network and account settings. PolishUp reads the active Hermes Skills Hub lock locally. Use `status --check` to check npm as well.

The PolishUp CLI registers session hooks for Codex, Claude Code and Gemini CLI, a terminal plugin for OpenCode 2 or an interactive extension for Pi or Oh My Pi. Native Codex and Claude Code packages include their own hook. These integrations check for missing core files and request public version metadata at most once per day per source and user cache. Standalone installs check `https://registry.npmjs.org/polishup-cli/latest`. Native plugin hooks check `https://raw.githubusercontent.com/fachriaziz/polishup/main/package.json`. They send no prompts, files, project paths or installed versions. They do not download or execute the new release.

The cache in `~/.polishup/notifications` holds the last check time, release version and notice state keyed by a hash of the installation path and agent. It can remain after uninstall and is safe to delete. Set `POLISHUP_NO_NOTICES=1` in the agent environment to skip these checks. Explicit updates still use npm or the native manager.

New standalone project hooks require `POLISHUP_PROJECT_NOTICES=1` in the installer environment. Enable it only for projects you trust. Existing registrations can remain after an update and are removed by uninstall where managed by PolishUp. Review hook approvals in your agent.

The installer checks local paths and configuration to identify agents and scopes. It writes skill files, installation records and recovery backups on your machine. Backups can include local edits and remain after uninstall. Review the recovery path printed by the CLI before deleting backups.

Package downloads and update checks contact npm. GitHub, the Skills CLI and native plugin managers may also handle installation requests depending on the route you choose. Those services can receive network information such as your IP address and the requested package or repository. Their policies govern logging and retention. A manual copy avoids the installer and its update checks.

## Local browser runtime

Personal CLI installs share a versioned Playwright driver in `~/.polishup/live`. Its local receipt records versions and hashed installation identifiers. Project-only and manual destinations skip this setup. Installation and session hooks do not open a browser or download browsers.

`polishup live check` opens an isolated browser with a local test page and closes it. It does not attach to your existing tabs. The browser may use its own network services. The optional `polishup live install-browser` command contacts Playwright's download hosts for Chromium (default), Firefox or WebKit and supporting files. These go into Playwright's browser cache. Removing the last CLI-managed installation releases the driver after active sessions finish. Browser installations, shared caches and modified files are preserved.

`polishup live start <local-url>` opens a trusted development site in a separate, temporary browser context. Only the managed window receives the toolbar. Live displays the site in a same-origin frame so the page can resize independently. If embedding is blocked, Live may request the URL again in a direct view. Choosing a browser with `--browser` does not attach to a personal profile. The site still runs its own scripts and network requests. Preview changes, briefs and notes live in the page, where its scripts can access them. Keep sensitive information out. Copying feedback writes it to your clipboard or displays it for manual copying. Browsing the site can still trigger real actions.

Edited wording appears in the page and in copied drafts or notes made on that draft. Review it before sharing. Reloading clears local edits and notes. Theme and toolbar label preferences stay in memory for the session. The editor bundles its font and icons locally. Area reviews share region coordinates, optional structural hints and gap measurements with the harness when claimed. No screenshot is included.

The optional agent channel uses a local pipe or socket and a temporary key under `~/.polishup/live`. The active key expires after one hour or on normal exit. When the launching chat has a thread binding and no unresolved source write, Live replaces the expired key for a 15-minute recovery window. Only status and explicit reconnect are available during recovery. A reconnect from the original workspace and thread restores an hour of access. It does not replay queued work. A crash can leave an inactive key. Claiming a request exposes the brief, structural path, viewport, selected styles and locks to the harness and its configured provider. Only checked Agent notes and chosen reference styles are included. Implementation requests include selected bounds, optional area anchors and gap measurements, and the original and desired values for approved styles or wording. Excluded changes and notes on excluded targets stay local. The brief applies to the whole request. Keep wording checks text locally. Copy request exports reviewed feedback without contacting the agent. The page can access the review, so exclude sensitive details.

Audit current view immediately queues a read-only request for up to five locally selected visible targets, or copies it offline. Critique can include selected element bounds in viewport pixels and per-target draft styles. Edited wording is omitted by default. Checking the wording box for a target includes its displayed original and new text in that critique or clipboard export. Short row headings help identify selections locally and are excluded from automatic descriptions. Full feedback copies can persist in clipboard history. Critique and implementation requests include page scroll offsets when scrolled. Implementation requests can include style flexibility and responsive scope. Canceling a queued request leaves it local. **Copy unsent request** exports its context for chat, including selected comments and shared styles. When a Codex shell provides a thread ID, Live compares its hash over the local channel to prevent accidental pickup from another thread. The ID and hash stay out of the page and agent request. This routing check cannot authenticate a user.

The color picker sends supported solid color pairs to the local contrast helper.

Agent findings and design options appear in the managed page. **Save as comment** saves a local note. Review its contents before including it in a request. Browsing options does not contact the agent. **Use option** updates the local draft only.

For **Verify changes**, Live keeps one comparison in session memory across reloads of the same URL. It includes viewport and theme, element IDs and roles, control state, measured styles, approved text edits, digests of row identifiers and surrounding wording and nearby dimensions. The comparison stays local and is separate from the request sent to the agent. **Finish review** clears the comparison without changing the page. The next claimed implementation replaces it. Changing URL, canceling that implementation or ending the session clears it. Feedback requires a separate action.

An interactive chat can wait for one request and start another bounded wait after each reply. **Stop listening** ends the active wait. Manual pickup copies a short request code. If the receiver drops during submission, the request stays queued for manual copying. A host monitor can instead watch for a short request code. **Copy pickup code** includes the same code without the brief or session key. Neither notification claims work. The original agent needs access to the session to retrieve it. After expiry, an unclaimed request can be copied from the current page until the draft resets. Clipboard-only actions export the details you chose, including notes and constraints. They do not send them to an agent.

Live checks workspace identity without reading or writing application source files. Local status prints a short hash of the workspace path, module revisions and the offline launcher path. Redact them before sharing diagnostic output. While reviewing or waiting for a reply, Live compares bounded page text, control state and styles in memory to detect changes. This comparison stays in the page. Design approval requests implementation. The coding agent uses its own tools under the trusted task and host permissions. Canceling a request cannot reverse changes to the project. A claimed implementation can block further requests within the session after reload or interruption. Check the original worker and project changes before resolving the hold. Closing Live discards that session state.

## Support

Information you post in [GitHub issues](https://github.com/fachriaziz/polishup/issues) is public and can remain visible after an issue closes. Share only redacted examples. For privacy questions or removal requests, contact the maintainer through GitHub without reposting sensitive details. Follow [the security policy](SECURITY.md) for vulnerabilities.
