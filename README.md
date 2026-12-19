<h1 align="center"><img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/banner.png" alt="PolishUp" width="680"></h1>

<p align="center"><strong>An AI agent skill for better writing, design and code, built to catch AI slop.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/polishup-cli"><img alt="npm version" src="https://img.shields.io/npm/v/polishup-cli?label=npm"></a>
  <a href="https://www.skills.sh/fachriaziz/polishup/polishup"><img alt="PolishUp on skills.sh" src="https://img.shields.io/badge/skills.sh-PolishUp-222222"></a>
  <a href="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml"><img alt="CI checks on main" src="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/fachriaziz/polishup/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-365a8c"></a>
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#showcase">Showcase</a> · <a href="#usage">Usage</a> · <a href="#compatibility">Compatibility</a> · <a href="#local-tools">Local tools</a>
</p>

## Install

Run this in your project folder with Node.js 22 or later.

```sh
npx polishup-cli
```

Select **Install**, choose your agents with Space, then press Enter. Choose **Personal** for all your projects or **This project** for the current repository. Review the suggested methods or select **Customize** to change them.

| Method | How it works |
| --- | --- |
| **Automatic** (recommended) | Chooses a method for each agent and keeps existing installations in place. |
| **Native** | Your agent’s plugin or skill manager installs and manages PolishUp. |
| **Standalone** | PolishUp CLI installs and manages files in your agent’s skills folder. |

Both methods include the same skill and references. Automatic prefers Native for personal installs with a compatible Codex, Claude Code or GitHub Copilot CLI. Project installs default to Standalone.

Start a new chat and ask for PolishUp by name. Run `npx polishup-cli` again to check, update or remove an installation. You can also manage native installs directly in your agent.

## Showcase

Same brief and photo. The revised page highlights daily running and gives shoppers one clear next step.

| Before · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-before.html) | After · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-after.html) |
| --- | --- |
| ![Road One with a generic headline and competing actions](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-before.png) | ![Road One with a daily running headline and one primary action](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-after.png) |

[Photo by Marc Kleen on Unsplash](https://unsplash.com/photos/person-running-in-neon-green-sneakers-wD5hNp3O-1g)

## Usage

Ask PolishUp to **create**, **refine**, **redesign** or **review**. A review leaves your files unchanged.

| Task | Example prompt |
| --- | --- |
| [Writing](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/writing/index.md) | Rewrite this payment error so customers know how to try again. Keep `{amount}` unchanged. |
| [UI design](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/ui-ux/index.md) | Redesign the checkout for mobile. Match the spacing in this screenshot and keep our brand colors. |
| [Code review](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/code/index.md) | Could clicking Pay twice charge a customer twice? Review the checkout code and suggest a fix. Leave the files unchanged. |

**Share context.** Tell the agent who the work is for and what to keep. A screenshot or writing sample helps it match your style.

PolishUp flags unsupported claims, repetitive layouts and unnecessary code. It avoids em dashes and semicolons in new prose while preserving exact quotes, data and code syntax.

## Compatibility

| Agent | Standalone | Native |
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

## Local tools

These checks run offline. Search in English or try Indonesian keywords such as `kode terlalu rumit`. Open a matching guide for advice on the specific issue.

```sh
npx polishup-cli color check "#222222" "#ffffff"
npx polishup-cli text check README.md --markdown --guidance
npx polishup-cli search "retry payment"
```

- [Color tools](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/colors.md) check contrast, rank nearby project colors with `color match "#181f18" --input tokens.json` and preview suggestions with `color generate`.
- [Text checker](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#optional-text-check) flags em dashes, semicolons and leftover citation markers. Compare revisions with `--baseline previous.md` or translation placeholders with `--source original.txt`.
- [Guide search](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#find-a-guide) finds up to three sections in the installed guides. Run `npx polishup-cli guide "<id>"` with a result ID to read that section.
- [Component inspection](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#resolve-visual-feedback) measures a named element and optionally checks its color contrast in an existing Playwright session. Compare saved layout snapshots offline with `npx polishup-cli compare before.json after.json`.

## Development

Clone the repository, then run `npm ci --ignore-scripts` and `npm test`. Edit the skill in `skills/polishup/`. Run `npm run sync` to update the copies for each agent, then run the tests again.

[Privacy](https://github.com/fachriaziz/polishup/blob/main/PRIVACY.md) · [Security](https://github.com/fachriaziz/polishup/blob/main/SECURITY.md) · [Support](https://github.com/fachriaziz/polishup/issues) · [MIT license](https://github.com/fachriaziz/polishup/blob/main/LICENSE) · [Color.js notice](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/scripts/NOTICE.txt)
