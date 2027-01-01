<h1 align="center"><img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/banner.png" alt="PolishUp" width="680"></h1>

<p align="center"><strong>An AI agent skill for better writing, design and code, built to catch AI slop.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/polishup-cli"><img alt="npm version" src="https://img.shields.io/npm/v/polishup-cli?label=npm"></a>
  <a href="https://www.skills.sh/fachriaziz/polishup/polishup"><img alt="PolishUp on skills.sh" src="https://img.shields.io/badge/skills.sh-PolishUp-222222"></a>
  <a href="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml"><img alt="CI checks on main" src="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/fachriaziz/polishup/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-365a8c"></a>
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#features">Features</a> · <a href="#how-it-works">How it works</a> · <a href="#usage">Usage</a> · <a href="#polishup-live-preview">Live</a> · <a href="#compatibility">Compatibility</a> · <a href="#local-tools">Local tools</a>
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
| [Writing](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/writing/index.md) | Edit for voice and clarity, localize product copy and preserve facts and placeholders. Includes English and Indonesian examples. |
| [Design](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/ui-ux/index.md) | Choose a visual direction, refine layout and typography, and check flows, components, motion and accessibility. Covers standalone graphics too. |
| [Code](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/code/index.md) | Trace defects, implement features, review architecture and technical debt, simplify code and verify behavior, performance and compatibility. |
| [AI slop review](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/SKILL.md) | Spot filler, repetitive layouts and unnecessary abstractions. Keep patterns that serve a purpose. |

## How it works

<picture>
  <source media="(max-width: 650px)" srcset="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/workflow-mobile.svg">
  <img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/workflow.svg" alt="Your agent applies PolishUp guidance to your request and project, optionally using guide search, text checks, color tools and layout measurements before delivering edits or findings." width="900">
</picture>

PolishUp has one skill. Its [entry point](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/SKILL.md) maps decisions to required sections and optional references. A label edit may need only the writing rules. If the label clips, the agent can also measure overflow, adjust the layout and compare the result.

For [work across domains](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/workflow.md), the agent checks what the product can do before it promises anything in the interface. It reuses relevant project context in the conversation. No project memory file or extra agents are required.

## Install

For the published release, run this in your project folder with Node.js 22 or later. To try unpublished changes, see [Development](#development).

```sh
npx polishup-cli
```

Select **Install**, choose agents with Space and press Enter. Choose **Personal** for all projects or **This project** for the current repository.

**Automatic** recommends a method per agent. **Native** uses your agent’s plugin manager. **Standalone** lets the PolishUp CLI manage the same skill files. Project installs default to Standalone.

Use `--dry-run` to preview the selected setup. In builds with Live, personal installs share a runtime. Project and manual installs leave it alone. Run the installer again to check, update or remove PolishUp.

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

Codex and Claude Code can show update notices for both methods. Standalone also supports notices in OpenCode 2, Gemini CLI, Pi and Oh My Pi. New standalone project hooks require `POLISHUP_PROJECT_NOTICES=1` during setup. Enable them only in trusted projects. Hosts may require approval. Set `POLISHUP_NO_NOTICES=1` in the agent environment to silence notices.

### Choose agents and scope

```sh
npx polishup-cli install --agent codex,claude --scope project
npx polishup-cli install --agent codex --scope user --standalone
npx polishup-cli --help
```

Add `--dry-run` to preview changes. Supplying both `--agent` and `--scope` defaults to Standalone during installation. Use `--standalone` only with `install`. For later commands, keep the agent and scope and omit that flag. Use `--no-input` to disable prompts.

### Native setup

```sh
npx polishup-cli --native --agent codex
npx polishup-cli --native --agent claude
npx polishup-cli --native --agent antigravity
npx polishup-cli --native --agent hermes
npx polishup-cli --native --agent copilot
```

These commands use the host CLI. Claude Code also supports `--scope project`. For Antigravity, check `agy plugin list` and repeat the install command to replace the plugin after saving local edits.

</details>

## Usage

Start a new chat and describe what you want to change or review. Your agent may select PolishUp automatically. To invoke it directly, use the [shortcut for your agent](#compatibility) or its skill picker.

| Task | Example prompt |
| --- | --- |
| Write | Use PolishUp to rewrite “Something went wrong” for a payment timeout. Keep `{amount}` and avoid claiming the payment failed. |
| Design | Use PolishUp to redesign this mobile checkout. Match the attached screenshot’s spacing and keep our brand colors. |
| Simplify | Use PolishUp to simplify this handler. Keep payment validation and duplicate charge protection. |
| Review | Use PolishUp to check whether clicking Pay twice can create two orders. Report findings without editing files. |
| Build | Use PolishUp to add a retry flow for failed uploads. Keep the selected file, explain what happened in Indonesian and test a second failure. |

**Share context.** Include a screenshot, writing sample or project reference. Tell the agent who the work is for and what to preserve.

### PolishUp Live (preview)

Point to a problem on your local site, ask your agent for feedback, and try changes in the browser. Previews leave your source files untouched.

You’ll need a **personal CLI install** with Live and a compatible browser. Start your local site, then ask your agent to open it using your development URL.

> Start PolishUp Live on http://localhost:3000. Keep listening for feedback in this chat and leave the source unchanged.

- **Review the page.** Choose **Audit current view** or select specific elements and choose **Critique**.
- **Try an edit.** Choose **Try change** on a finding, then compare the preview with the original.
- **Share feedback.** Open **What will be shared** before sending. Critique sends no screenshot, so your agent needs access to the same view or a crop you share.

If feedback stays queued, choose **Copy pickup code** and paste it into the original chat.

[Editor controls](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/live-editor.md) · [Setup and recovery](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/live.md)

## Local tools

The checks run locally after installation. Your agent can also use the bundled scripts directly.

```sh
npx polishup-cli search "retry payment"
npx polishup-cli text check README.md --markdown --guidance
npx polishup-cli color check "#222222" "#ffffff"
```

| Tool | Use it to |
| --- | --- |
| [`search` and `guide`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#find-a-guide) | Find up to three sections using English or Indonesian keywords. Read one or more with `guide "<id>" [more-ids...]`. Overlapping sections appear once. |
| [`text check`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#optional-text-check) | Flag em dashes, semicolons and leftover citation markers. Compare revisions with `--baseline` or translation placeholders with `--source`. For plain revisions, add `--check-literals` to compare numeric strings and single-line double quotations. Use `--guidance` to locate mismatches. |
| [`color`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/colors.md) | Check contrast, find nearby project colors with an optional contrast filter or generate palette options. |
| [`inspectSelection` and `compare`](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#resolve-visual-feedback) | Measure a component in an existing Playwright session. Compare saved snapshots offline with `compare before.json after.json` to track overflow distances and constraints. |

A clean text check only covers the patterns above. Your agent still needs to assess facts, tone and intent.

## Compatibility

Discovery varies by host and version. If several copies appear, check which path your agent loaded. Empty cells indicate no native installer in the CLI.

| Agent | Standalone shortcut | Native access |
| --- | --- | --- |
| Codex | `$polishup` | `$polishup:polishup` |
| Claude Code | `/polishup` | `/polishup:polishup` |
| OpenCode | `/polishup` | |
| Antigravity | `/polishup` | Ask by name |
| Cursor | Select PolishUp in the Agent menu | |
| Hermes | `/polishup` | Skills Hub |
| Pi, Oh My Pi | `/skill:polishup` | |
| GitHub Copilot | `/polishup` in CLI or ask by name | Copilot CLI |
| Cline, Devin Desktop | `/polishup` | |
| Gemini CLI | Ask by name | |

Hermes requires a trusted project for project skills. Native installs use the active account or profile.

## Development

From a trusted checkout with Node.js 22+ and npm, preview the local CLI without installing a skill.

```sh
npm ci --ignore-scripts
node cli/index.mjs install --agent codex --scope project --standalone --dry-run
```

Edit the skill in `skills/polishup/`. Keep the routing table short and link new topics from the relevant domain index. Edit the color tool in `cli/`. Run `npm run sync` to rebuild the bundled tool and notice and refresh the seven host copies. Include the generated changes with their source.

Add a focused regression test for behavior changes. Run `npm test` for the read-only sync check and test suite, then `npm pack --dry-run` to inspect the distribution. See the [evaluation guide](https://github.com/fachriaziz/polishup/blob/main/evals/README.md) for optional probes and the [Live tests](https://github.com/fachriaziz/polishup/blob/main/evals/live/README.md) for browser requirements. Live uses the pinned `playwright-core` driver and needs a compatible browser.

[Privacy](https://github.com/fachriaziz/polishup/blob/main/PRIVACY.md) · [Security](https://github.com/fachriaziz/polishup/blob/main/SECURITY.md) · [Support](https://github.com/fachriaziz/polishup/issues) · [MIT license](https://github.com/fachriaziz/polishup/blob/main/LICENSE) · [Color.js notice](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/scripts/NOTICE.txt)
