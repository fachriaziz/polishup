<h1 align="center"><img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/banner.png" alt="PolishUp" width="680"></h1>

<p align="center"><strong>An AI agent skill for better writing, design and code, built to catch AI slop.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/polishup-cli"><img alt="npm version" src="https://img.shields.io/npm/v/polishup-cli?label=npm"></a>
  <a href="https://www.skills.sh/fachriaziz/polishup/polishup"><img alt="PolishUp on skills.sh" src="https://img.shields.io/badge/skills.sh-PolishUp-222222"></a>
  <a href="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml"><img alt="CI checks on main" src="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/fachriaziz/polishup/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-365a8c"></a>
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#features">Features</a> · <a href="#how-it-works">How it works</a> · <a href="#usage">Usage</a> · <a href="#compatibility">Compatibility</a> · <a href="#local-tools">Local tools</a>
</p>

## Showcase

One brief, one photo. The revised concept tells runners what the shoe is for and gives them one clear next step.

| Before · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-before.html) | After · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-after.html) |
| --- | --- |
| ![Road One with a generic headline and competing actions](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-before.png) | ![Road One with a daily running headline and one primary action](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-after.png) |

[Photo by Marc Kleen on Unsplash](https://unsplash.com/photos/person-running-in-neon-green-sneakers-wD5hNp3O-1g)

## Features

| Area | What PolishUp helps your agent do |
| --- | --- |
| [Writing](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/writing/index.md) | Replace vague claims with specifics, clarify instructions and preserve meaning across languages. |
| [UI and UX](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/ui-ux/index.md) | Improve layout, navigation and feedback using your existing components and styles. |
| [Code](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/code/index.md) | Find simpler implementations, reuse existing logic and check failure paths before removing safeguards. |
| [AI slop review](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/SKILL.md) | Spot filler, repetitive layouts and unnecessary abstractions. Keep patterns that serve a purpose. |

## How it works

<picture>
  <source media="(max-width: 650px)" srcset="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/workflow-mobile.svg">
  <img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/workflow.svg" alt="Your agent applies PolishUp guidance to your request and project, optionally using guide search, text checks, color tools and layout measurements before delivering edits or findings." width="900">
</picture>

Your agent chooses the guidance that fits the task. A label edit may only need the writing rules. For a clipped button, the agent can measure overflow in Playwright, adjust the layout and compare the result.

## Install

Run in your project folder with Node.js 22 or later.

```sh
npx polishup-cli
```

Select **Install**, choose agents with Space and press Enter. Choose **Personal** for all projects or **This project** for the current repository.

**Automatic** recommends a method per agent. **Native** uses your agent’s plugin manager. **Standalone** lets the PolishUp CLI manage the same skill files. Project installs default to Standalone.

Run the installer again to check, update or remove PolishUp.

## Usage

Start a new chat and ask for PolishUp by name.

| Task | Example prompt |
| --- | --- |
| Write | Use PolishUp to rewrite “Something went wrong” for a payment timeout. Keep `{amount}` and avoid claiming the payment failed. |
| Design | Use PolishUp to redesign this mobile checkout. Match the attached screenshot’s spacing and keep our brand colors. |
| Simplify | Use PolishUp to simplify this handler. Keep payment validation and duplicate charge protection. |
| Review | Use PolishUp to check whether clicking Pay twice can create two orders. Report findings without editing files. |

**Share context.** Include a screenshot, writing sample or project reference. Tell the agent who the work is for and what to preserve.

## Local tools

The checks run locally after installation. Your agent can also use the bundled scripts directly.

```sh
npx polishup-cli search "retry payment"
npx polishup-cli text check README.md --markdown --guidance
npx polishup-cli color check "#222222" "#ffffff"
```

| Tool | Use it to |
| --- | --- |
| [`search` and `guide`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#find-a-guide) | Find up to three sections using English or Indonesian keywords. Read one with `guide "<id>"`. |
| [`text check`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#optional-text-check) | Flag em dashes, semicolons and leftover citation markers. Compare revisions with `--baseline` or translation placeholders with `--source`. |
| [`color`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/colors.md) | Check contrast, match nearby project colors or generate palette options. |
| [`inspectSelection` and `compare`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#resolve-visual-feedback) | Measure a component in an existing Playwright session. Compare saved snapshots offline with `compare before.json after.json`. |

A clean text check only covers the patterns above. Your agent still needs to assess facts, tone and intent.

## Compatibility

Use the shortcut below or ask for PolishUp by name. Empty cells indicate no native installer in the CLI.

| Agent | Standalone shortcut | Native access |
| --- | --- | --- |
| Codex | `$polishup` | `$polishup:polishup` |
| Claude Code | `/polishup` | `/polishup:polishup` |
| OpenCode | `/polishup` | |
| Antigravity | `/polishup` | Ask by name |
| Cursor | Select PolishUp in the Agent menu | |
| Hermes | `/skill polishup` | Skills Hub |
| Pi, Oh My Pi | `/skill:polishup` | |
| GitHub Copilot | Ask by name | Copilot CLI |
| Gemini CLI, Cline, Devin Desktop | Ask by name | |

Hermes requires a trusted project for project skills. Native installs use the active account or profile.

<details>
<summary><strong>Advanced commands</strong></summary>

### Manage installations

```sh
npx polishup-cli status
npx polishup-cli status --check
npx polishup-cli update
npx polishup-cli uninstall
```

Project commands use the nearest Git root or the current folder if none is found. Run them directly from the root if the repository is your home folder, system temporary folder or drive root.

`status` checks native managers and flags missing or edited standalone files. Add `--check` to compare the installer with npm.

Codex and Claude Code can show update notices for both methods. Standalone also supports notices in OpenCode 2, Gemini CLI, Pi and Oh My Pi. Hooks may require approval. Set `POLISHUP_NO_NOTICES=1` to turn notices off.

### Choose agents and scope

```sh
npx polishup-cli install --agent codex,claude --scope project
npx polishup-cli install --agent codex --scope user --standalone
npx polishup-cli --help
```

Add `--dry-run` to preview changes. Supplying both `--agent` and `--scope` defaults to Standalone. Use `--no-input` to disable prompts.

### Native setup

```sh
npx polishup-cli --native --agent codex
npx polishup-cli --native --agent claude
npx polishup-cli --native --agent antigravity
npx polishup-cli --native --agent hermes
npx polishup-cli --native --agent copilot
```

These commands use the host CLI. Claude Code also supports `--scope project`. For Antigravity, check `agy plugin list` and repeat the install command to replace the plugin after saving local edits.

### Other installers

- [Skills CLI](https://skills.sh/docs/cli) · `npx skills add fachriaziz/polishup`
- **Manual** · Copy the [polishup folder](https://github.com/fachriaziz/polishup/tree/main/skills/polishup) into your agent’s skills directory. For the OpenCode shortcut, also copy [polishup.md](https://github.com/fachriaziz/polishup/blob/main/.opencode/commands/polishup.md) into its commands directory.

Manage these copies with the original installation method.

</details>

## Development

Clone the repository, then run `npm ci --ignore-scripts` and `npm test`. Edit the skill in `skills/polishup/`. Run `npm run sync` to update the copies for each agent, then run the tests again.

[Privacy](https://github.com/fachriaziz/polishup/blob/main/PRIVACY.md) · [Security](https://github.com/fachriaziz/polishup/blob/main/SECURITY.md) · [Support](https://github.com/fachriaziz/polishup/issues) · [MIT license](https://github.com/fachriaziz/polishup/blob/main/LICENSE) · [Color.js notice](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/scripts/NOTICE.txt)
