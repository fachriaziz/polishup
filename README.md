<h1 align="center"><img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/banner.png" alt="PolishUp" width="680"></h1>

<p align="center"><strong>An AI agent skill for better writing, design and code, built to catch AI slop.</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/polishup-cli"><img alt="npm version" src="https://img.shields.io/npm/v/polishup-cli?label=npm"></a>
  <a href="https://www.skills.sh/fachriaziz/polishup/polishup"><img alt="PolishUp on skills.sh" src="https://img.shields.io/badge/skills.sh-PolishUp-222222"></a>
  <a href="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml"><img alt="CI checks on main" src="https://github.com/fachriaziz/polishup/actions/workflows/checks.yml/badge.svg?branch=main"></a>
  <a href="https://github.com/fachriaziz/polishup/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-365a8c"></a>
</p>

<p align="center">
  <a href="#install">Install</a> · <a href="#showcase">Showcase</a> · <a href="#usage">Usage</a> · <a href="#install-by-agent">Agents</a> · <a href="#update-or-uninstall">Updates</a> · <a href="#local-tools">Local tools</a>
</p>

## Install

Run this in your project folder with Node.js 22 or later.

```sh
npx polishup-cli
```

Choose your agent and select **This project** or **Personal installation**. Start a new chat and ask for PolishUp by name.

[Install by agent](#install-by-agent) · [Update or uninstall](#update-or-uninstall)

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

## Install by agent

Choose one command. Use `--scope user` instead of `--scope project` for a personal skill. Native installs use your agent’s CLI and active account.

| Agent | Project skill | Native install |
| --- | --- | --- |
| Codex | `npx polishup-cli --agent codex --scope project` | `npx polishup-cli --native --agent codex` |
| Claude Code | `npx polishup-cli --agent claude --scope project` | `npx polishup-cli --native --agent claude` |
| OpenCode | `npx polishup-cli --agent opencode --scope project` | N/A |
| Antigravity | `npx polishup-cli --agent antigravity --scope project` | `npx polishup-cli --native --agent antigravity` |
| Cursor | `npx polishup-cli --agent cursor --scope project` | N/A |
| Hermes | `npx polishup-cli --agent hermes --scope project` | `npx polishup-cli --native --agent hermes` |
| Oh My Pi | `npx polishup-cli --agent omp --scope project` | N/A |
| Gemini CLI | `npx polishup-cli --agent gemini --scope project` | N/A |
| GitHub Copilot | `npx polishup-cli --agent copilot --scope project` | N/A |

Claude Code also supports `--native --scope project`. Hermes requires a trusted project for project installs.

- [Skills CLI](https://skills.sh/docs/cli) · `npx skills add fachriaziz/polishup`
- **Manual** · Copy the [polishup folder](https://github.com/fachriaziz/polishup/tree/main/skills/polishup) into your agent’s skills directory. For the OpenCode shortcut, also copy [polishup.md](https://github.com/fachriaziz/polishup/blob/main/.opencode/commands/polishup.md) into its commands directory.

### Chat shortcuts

| Agent | Standalone skill | Native install |
| --- | --- | --- |
| Codex | `$polishup` | `$polishup:polishup` |
| Claude Code | `/polishup` | `/polishup:polishup` |
| Antigravity | `/polishup` | Ask for PolishUp by name |
| OpenCode | `/polishup` | N/A |
| Cursor | Select PolishUp in the Agent slash menu | N/A |
| Oh My Pi | `/skill:polishup` | N/A |
| Hermes | `/skill polishup` | `/skill polishup` |
| Gemini CLI, GitHub Copilot | Ask for PolishUp by name | N/A |

## Update or uninstall

Use the same method you used to install PolishUp.

| Installer | Update | Remove |
| --- | --- | --- |
| PolishUp CLI | `npx polishup-cli update` | `npx polishup-cli uninstall` |
| Skills CLI (project) | `npx skills update polishup -p` | `npx skills remove polishup` |
| Native Codex | `npx polishup-cli update --native --agent codex` | `npx polishup-cli uninstall --native --agent codex` |
| Native Claude Code | `npx polishup-cli update --native --agent claude` | `npx polishup-cli uninstall --native --agent claude` |
| Native Antigravity | Save local edits and repeat the native install command | `agy plugin uninstall polishup` |
| Hermes Skills Hub | `hermes skills update polishup` | `hermes skills uninstall polishup` |

For a Claude Code project plugin, add `--scope project` to either command. For manual installs, back up local edits before replacing or removing the skill folder.

## Local tools

```sh
npx polishup-cli color check "#222222" "#ffffff"
npx polishup-cli text check draft.txt
```

- [Color tools](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/colors.md) check contrast and generate palette previews.
- [Text checker](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#optional-text-check) flags em dashes, semicolons and leftover citation markers. Add `--source original.txt` to compare translation placeholders like `{name}`.

## Development

Clone the repository, then run `npm ci --ignore-scripts` and `npm test`. Edit the skill in `skills/polishup/`. Run `npm run sync` to update the copies for each agent, then run the tests again.

[Privacy](https://github.com/fachriaziz/polishup/blob/main/PRIVACY.md) · [Security](https://github.com/fachriaziz/polishup/blob/main/SECURITY.md) · [Support](https://github.com/fachriaziz/polishup/issues) · [MIT license](https://github.com/fachriaziz/polishup/blob/main/LICENSE) · [Color.js notice](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/scripts/NOTICE.txt)
