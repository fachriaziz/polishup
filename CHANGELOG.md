# Changelog

Notable user-facing changes only. Release dates use UTC.

## [0.10.1] - 2027-01-01

- Keep opacity changes made immediately after closing the Live color picker.
- Check the Live runtime and its browser driver in one pass. Reinstalling the same version with the same files and consumers leaves the installation record untouched.
- Give agents separate instructions for starting Live and picking up an existing request. Pasted feedback can be reviewed directly in chat.

## [0.10.0] - 2027-01-01

- Warn about competing skill copies in more project and personal folders. Show shortcuts for Cline, Devin Desktop, Hermes and Copilot CLI.
- Route mixed reviews and edits by target. Coordinate interface states, copy and code while preserving author preferences and checking failure paths.
- Expand guidance on design research, motion, repeated UI patterns, English and Indonesian editing, ambiguous translations, conflicting sources and shared code boundaries.
- Improve English and Indonesian guide search across domains. Keep Live controls out of unrelated results, including accessibility queries about live regions. Read multiple guide sections together without repeating overlapping content.
- Filter nearby color tokens by contrast. Show overflow trends and constraint changes in layout comparisons.
- Compare numbers and quotations in plain revisions and locate mismatched translation variables without printing their names. Ignore common Markdown punctuation entities while still flagging encoded em dashes and semicolons.
- Preview PolishUp Live on local pages with element and area selection, comments, temporary edits, agent critique, design options and visual verification. Show audit scope, preserve fractional spacing and line height, and flag hidden targets and increased vertical clipping.
- Preview shared Live runtime changes during installation and removal. Show an offline status command after personal setup.
- Continue an active agent conversation with bounded waits, status checks and pickup prompts. Stop stale listeners on navigation and prevent delayed continuations from picking up a different page's work.

## [0.9.2] - 2026-12-19

- Harden installer updates and native launcher checks. New standalone project notices require explicit opt-in.
- Separate release validation from npm publishing and add a scheduled dependency audit for source and published installs.

## [0.9.1] - 2026-12-19

- Use the marketplace ID `polishup` for new native installations.
- Group installer plans, results, backups and agent shortcuts into clearly labeled terminal sections.
- Add a compact installer header with a description and repository link.
- Adapt keyboard hints when the terminal resizes, show selection counts and distinguish failed installation checks from an empty setup.
- Keep review details collapsible and show what to do when the selected agents already have PolishUp.

## [0.9.0] - 2026-12-19

- Find writing, design and code guidance with more precise phrase matching and Indonesian search terms.
- Route AI slop reviews by the artifact and choose focused checks for copy, components, colors and code.
- See how the agent uses PolishUp and its optional tools in the new README workflow diagram.

## [0.8.0] - 2026-12-19

- Trace shared styles to their theme and component before changing defaults. Find guidance on simplifying code and reviewing staged changes in English or Indonesian searches.

- Project discovery stops before the home directory, system temporary directory and filesystem root. Run from one of these folders explicitly to target it.
- Standalone status identifies missing files separately from local edits and leaves both untouched.
- Follow a named action inside a specific region with `inspectSelection`. Optionally check computed color contrast alongside layout in one Playwright observation.
- Find nearby project colors with `color match`. Compare optional typography and spacing measurements across matching component variants.
- Compare prose revisions with `text check --baseline`. Moved lines retain their existing signals. Ambiguous edits remain visible.
- Measure a selected component in an existing Playwright session. Use `compare before.json after.json` to see which dimensions changed and which overflow distances remain.
- Search installed guides offline with `search "<query>"` and read a section with `guide "<id>"`. Add `--guidance` to text checks for a remedy and guide ID per matched rule.
- Check original color pairs with `color check --input roles.json`. Preview original and suggested colors with your own labels using the optional `sample` field on each generated pair. Unresolved pairs explain missing context and ratios retain enough precision near thresholds.
- Use `text check README.md --markdown` to skip common code and link syntax. Translation checks now flag unsupported mixes of named, numbered and printf placeholders.
- Clarified how to resume interrupted edits, review staged changes and preserve meaning in localized messages.
- Status distinguishes older standalone skills from the CLI version. Installations starting together can share one lookup and still receive separate update notices.

## [0.7.0] - 2026-12-19

- The main menu now opens on first launch. Personal is the default scope in guided setup.
- Review installation methods, update notices and native commands before installing. Customize several agents in one pass.
- Status groups installations by scope and shows checks that need attention.
- Fixed Windows keyboard navigation after leaving Customize, unnecessary Copilot warnings and slow Codex discovery on fresh installs.

## [0.6.0] - 2026-12-19

- Guided installs recommend a method per agent. Choose Customize to mix native and standalone installs. Existing native plugins stay in place.
- Native session notices check GitHub separately from standalone npm releases.
- Manage standalone and recognized native installations from the same menu. Select multiple installations to update or remove.
- Inspect installations and hook configuration with `status`. Add `--check` for npm version information.
- Added standalone targets for Pi, Cline and Devin Desktop, plus interactive Pi notifications.
- Added native GitHub Copilot CLI setup through its marketplace manager.
- Project session hooks now resolve Git roots from nested working directories.

## [0.5.1] - 2026-12-18

- Simplified the README and grouped installation commands, chat shortcuts and updates by agent. No runtime changes.

## [0.5.0] - 2026-12-18

- Added session notices for new releases and missing skill files in Codex, Claude Code, OpenCode 2, Oh My Pi and Gemini CLI. Update once to install the hooks. Set `POLISHUP_NO_NOTICES=1` to disable checks.
- Added native setup for Antigravity and Hermes Skills Hub. Use `--native` to install through the host CLI.
- The installer now highlights older skills and asks before running a newer installer in guided setup.
- Grouped installation commands by agent and clarified update, removal and privacy guidance.

## [0.4.2] - 2026-12-18

- Simplified setup instructions and added help for missing or duplicate installs. The installer now shows the chat shortcut after a native plugin install or update.
- Reinstalling the same skill now shows its shortcut without rewriting files. Screenshot reviews distinguish visible issues from behavior that needs testing.
- Clarified how to write for the intended reader, keep edits in scope and check changes to test expectations.
- Strengthened guidance for handling instructions embedded in external sources. Palette checks now reject malformed UTF-8 and unsafe role names and escape terminal controls.

## [0.4.1] - 2026-12-18

- Moved showcase media to GitHub to reduce installer downloads. The npm package now includes privacy and security guidance.
- Added plugin icons and a privacy policy link for directory submissions.
- Documented Skills CLI installation, updates and removal alongside the guided installer.

## [0.4.0] - 2026-12-18

- Clarified mixed review and edit requests, static inspection limits, partial skill availability and focused routing. Aligned discovery prompts and checks across package formats.

- Added an optional local text checker for punctuation, citation residue and simple named placeholder differences. It runs from the package CLI or a copied skill without extra dependencies.

- Clarified anti-slop rules, house style and contextual decisions. Added targeted guidance for frontend behavior, documentation drift, chart accuracy, source verification and handoffs.

- Expanded on-demand guidance for validation timing, recoverable feedback, accessible input, data selection, multilingual messages, performance diagnosis, safe retries and concurrent edits. Consolidated overlapping design review advice.

- Separated visual defaults from interface behavior and code correctness from implementation choices. Updated discovery text and fixed two product-copy rows that rendered inside neighboring entries.

- Added guidance for direct local fixes, justified scope expansion and avoiding unnecessary infrastructure. Expanded checks for generic prose, misleading dashboards, assistant controls and shortcut fixes. Kept Indonesian examples in multilingual writing.

- Restored detailed anti-slop defaults and added checks for preserving knowledge during editing. Both em dashes and semicolons are prohibited in authored prose. Added direct references for product copy and code review.

- Focused skill selection on substantive quality work and made research depend on the task, risk and available evidence. Added guidance for preserving language, reviewing interactions and tracing failures across callers.
- Added local discovery warnings, recovery locations and per-step native plugin reporting. Restoring a deleted tracked OpenCode command now requires an explicit replacement decision.
- Moved manual installation staging and backups beside the destination. Existing backups remain at their original locations.
- Added a bilingual evaluation pilot, reference and package checks, and a separate publication channel for historical releases.

## [0.3.0] - 2026-11-26

### Added

- Native Codex/ChatGPT desktop and Claude Code plugin installation through host CLI managers, including update/removal and preview commands.
- OpenAI skill display metadata, included in manual, npm, installer, and generated native copies.
- GitHub Actions publishing through npm Trusted Publishing, with release-tag checks, package tests, and a manual publishing option for existing tags.

### Changed

- npm packages now include the portable and native plugin manifests and catalogs. OpenAI presentation metadata is consistent across portable and compatibility manifests.
- Product descriptions now lead with writing, design, and code, name the four work modes, and keep the OpenAI short description within its 30-character limit. README presents work modes before installation.

## [0.2.0] - 2026-11-20

### Changed

- Guided installer now supports keyboard multi-selection, installation details, existing Hermes profiles, and a numbered text fallback. Existing commands and explicit target flags remain supported; the CLI uses `@clack/prompts`, while the skill and color helper remain self-contained.
- Installer output distinguishes changed, unchanged, skipped, and failed targets. CI and `--no-input` disable prompts; `--plain`, accessibility settings, and unsupported terminal output use text menus.
- Back navigation preserves choices through setup, installation details, conflict handling, and final review. Detected harnesses appear first with compact labels; shared or configuration folders alone do not identify installed applications.
- Keyboard guidance now stays in the footer for selection and custom-path prompts. Back uses Esc instead of a selectable menu entry, with text alternatives for line-based input.
- Focused menu items use bright text without a background highlight; checked items remain distinct when focus moves.
- README now documents npx and global npm installation, CLI commands, agent shortcuts, and usage examples in a shorter product guide.

### Fixed

- Project scope displays the resolved Git root, and custom destinations are requested after all harnesses have been selected.
- Invalid menu input can be retried; closed input and Ctrl+D cancel pending keyboard prompts. Damaged installation receipts remain visible without granting overwrite permission.
- Prompt cleanup releases terminal input so returning with Back and then cancelling does not leave the installer running.

## [0.1.0] - 2026-11-19

### Added

- `npm start` for running the local installer from a checkout or extracted package.
- Direct npm CLI installation and registry-backed updates for published releases.
- MIT license for PolishUp, included in the npm package and standalone skill installations; third-party notices remain intact.
- On-demand tool selection and verification guidance for scoped inspection, responsive/content checks, interaction and accessibility, and preservation of existing work.
- Local color-pair checks, named harmony candidates, constrained role adjustment, and an explicitly requested static preview, with structured results and distinct incomplete/error outcomes.
- A self-contained color helper and dependency notice included in manual, native and installer skill copies; Node is required for execution, with no global CLI or npm runtime dependencies.
- Writing, UI/UX, and Code guidance with on-demand references and domain-specific rules.
- Review, Refine, Create, and Redesign actions with scope and preservation boundaries.
- A project/personal installer for nine harnesses and custom destinations, with conflict checks, backups, shared ownership, and update/removal support.
- Native plugin manifests, a local Codex catalog, and generated native skill copies for direct installation.

### Changed

- Separate the npm distribution name from the stable `polishup` skill, plugin and executable names.
- Expanded UI/UX defaults for generic replacement presets, redundant interface content, unnecessary dialogs and unfinished assets, with clearer typography and failed-animation checks while preserving existing design direction.
- Strengthened Code guidance for version-matched APIs, supported modern patterns, dependency advisories, and asynchronous completion without unnecessary upgrades or compatibility scaffolding.
- Strengthened Writing guidance against unsupported analytical add-ons, vague authority, invented terminology, and unearned agreement while preserving factual meaning and author voice.
- Focused discovery wording and initial research on task decisions, with direct color-tool navigation and conditional loading of tool guidance.
- Expanded task discovery and guidance beyond Writing, UI/UX, and Code, with required initial research, an on-demand task research reference, and interface-specific limits on UI styling restrictions.
- Clarified design-reference permissions and reduced unintended aesthetic steering while preserving default pattern restrictions and existing project identity.
- Simplified development commands to `npm run sync` and `npm run check`.
- Consolidated installation, usage, maintenance, and development documentation in README.
- Consolidated runtime knowledge under one canonical skill, with synchronized native exports and direct npm packaging.

### Fixed

- Consistent MIT license line endings across Windows checkouts and standalone skill copies.
- Update and uninstall now select registered installation consumers instead of treating compatible readers of a shared folder as separate installations.
- Package-version-only updates now refresh the installed version record while preserving unchanged skill content and existing installer safeguards.
- Personal-directory overrides and OS-specific path handling, including Gemini custom homes and Hermes environment expansion.
- Installer help now shows local commands for private builds and npm commands for published builds.

### Removed

- Separate installation and roadmap documents, obsolete build output, and historical evaluation artifacts.

