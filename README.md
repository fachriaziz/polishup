<h1 align="center"><img src="assets/readme/banner.png" alt="PolishUp" width="720"></h1>

<p align="center">An agent skill for writing, interface design and code.</p>

<p align="center">
  <a href="#install"><img alt="Published npm version" src="https://img.shields.io/npm/v/polishup-cli?label=npm"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-365a8c"></a>
</p>

<p align="center">
  <a href="#install">Install</a> ·
  <a href="#showcase">Showcase</a> ·
  <a href="#what-it-covers">Features</a> ·
  <a href="#compatibility">Compatibility</a>
</p>

## Overview

PolishUp helps your agent catch vague claims, confusing UI and unnecessary code complexity. Ask it to **create** from a brief, **refine** specific details, **redesign** a defined area or **review** without changing files. The [skill](skills/polishup/SKILL.md) loads the rules for the task and brings in deeper references when needed.

## Install

Run from your project folder with Node.js 22 or newer.

```sh
npx polishup-cli
```

Pick your agent and scope, confirm the destination, then reload skills or start a new session. **Project** uses the nearest Git root or the current folder. **User** installs into your personal skill directory. Hermes project skills require a trusted Git project.

## Showcase

Two hero designs for **PolishUp Road One**, a daily running shoe concept. Both use the same brief and photo.

| [Before source](assets/readme/hero-before.html) | [After source](assets/readme/hero-after.html) |
| --- | --- |
| [![Road One hero with a purple gradient, a generic headline and two competing buttons.](assets/readme/hero-before.png)](assets/readme/hero-before.png) | [![Road One hero with a headline about daily running, one primary action and a large photo of a runner in citron shoes.](assets/readme/hero-after.png)](assets/readme/hero-after.png) |

The revised hero gives runners a clear use case and one next step. [Photo by Marc Kleen on Unsplash](https://unsplash.com/photos/person-running-in-neon-green-sneakers-wD5hNp3O-1g).

## What it covers

| Area | What PolishUp checks |
| --- | --- |
| [Writing](skills/polishup/references/writing/index.md) | Product copy, localization and documentation. Keep claims supported, cut filler and preserve facts or translation placeholders. |
| [UI/UX](skills/polishup/references/ui-ux/index.md) | Layout, typography, interaction states, responsive behavior and accessibility. Use a visual style that fits the product and the task. |
| [Code](skills/polishup/references/code/index.md) | Implementation, debugging and PR review. Find regressions, simplify overbuilt solutions and preserve behavior and safeguards. |

Across domains, PolishUp flags fabricated evidence and misleading claims about what works. Its house style excludes em dashes and semicolons from new or revised prose, with exceptions for verbatim quotes, immutable data and required syntax.

### Give your agent a brief

Share the goal, audience, what to keep and which decisions are open. Attach a screenshot, mockup, image, existing screen or brand guide when the look matters. Say which parts of the reference to follow.

> Use PolishUp to refine this onboarding hero for first-time developers. Keep the navy palette and install flow. Use the attached reference for layout density and type hierarchy. Replace vague claims with what the product actually does.

PolishUp supplies quality rules and defaults. Your brief sets the style. A gradient, expressive type or dense layout can fit when the project calls for it.

## Compatibility

| Agent | Installer ID | In agent chat |
| --- | --- | --- |
| Codex | `codex` | `$polishup review …` |
| Claude Code, OpenCode, Antigravity | `claude`, `opencode`, `antigravity` | `/polishup review …` |
| Cursor | `cursor` | Select PolishUp in the Agent chat slash menu |
| Oh My Pi | `omp` | `/skill:polishup …` |
| Gemini CLI, GitHub Copilot | `gemini`, `copilot` | Ask for PolishUp by name |
| Hermes | `hermes` | `/skill polishup`, then describe the task |

Shortcuts depend on the client and settings. Native plugins can use namespaced commands.

## Installation options

For Codex or Claude Code, use `npx polishup-cli install --plugin --agent codex` or substitute `claude`. The host CLI must be installed. Codex native plugins use personal scope. Claude Code also accepts `--scope project`.

For a manual install, copy the full `skills/polishup/` directory to the agent’s skill path. OpenCode’s slash command also needs [the command file](.opencode/commands/polishup.md). The Markdown skill works without Node.js.

Run `npx polishup-cli --help` for custom paths, automation and Hermes profiles. Use `--dry-run` to preview changes. Use `update` and `uninstall` with the original target to manage installer copies.

## Local tools

| Tool | Use |
| --- | --- |
| [Color tools](skills/polishup/references/colors.md) | Check contrast with `npx polishup-cli color check "#222222" "#ffffff"`. Generate palette candidates and an optional HTML preview from JSON. |
| [Text checks](skills/polishup/references/tools.md#optional-text-check) | Flag punctuation or citation residue and compare named placeholders. From this checkout, run `node cli/index.mjs text check draft.txt`. This helper is newer than the published `0.3.0` release. |

## Development

Run `npm ci --ignore-scripts` and `npm start` from the checkout. After editing skill or helper sources, run `npm run sync` and `npm test`.

[Report an issue](https://github.com/fachriaziz/polishup/issues) · [MIT license](LICENSE) · [Color.js notice](skills/polishup/scripts/NOTICE.txt)
