<h1 align="center"><img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/banner.png" alt="PolishUp" width="680"></h1>

<p align="center">PolishUp helps AI agents write clearly, design better interfaces and keep code simple.</p>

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

Open a terminal in your project folder and choose **one** install method.

**Quick install** with the [Skills CLI](https://skills.sh/docs/cli)

```sh
npx skills add fachriaziz/polishup
```

**Guided setup** with [polishup-cli](https://www.npmjs.com/package/polishup-cli) requires Node.js 22 or later.

```sh
npx polishup-cli@latest
```

In guided setup, choose your agent. Select **This project** to install in the current Git repository or **Personal installation** to use PolishUp across projects. Outside a Git repository, project installs use the current folder.

Start a new chat in your agent and try this prompt.

> Use PolishUp to rewrite “An error occurred during the authentication process” for a sign-in screen. Keep it short and don’t guess what went wrong.

For other setups, see [native plugins](#native-plugins) or [manual installation](#manual-installation).

## Showcase

Both examples use the same photo and brief for a fictional running shoe. The second design tells shoppers the shoe is for daily runs and gives them one clear next step.

| Before · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-before.html) | After · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-after.html) |
| --- | --- |
| ![Road One with a generic headline and competing actions](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-before.png) | ![Road One with a daily running headline and one primary action](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-after.png) |

[Photo by Marc Kleen on Unsplash](https://unsplash.com/photos/person-running-in-neon-green-sneakers-wD5hNp3O-1g)

## Usage

Ask PolishUp to **create** something new, **refine** a draft, **redesign** a screen or **review** your work without editing files.

| Task | Example prompt |
| --- | --- |
| [Writing](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/writing/index.md) | Rewrite this payment error so customers know how to try again. Keep `{amount}` unchanged. |
| [UI design](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/ui-ux/index.md) | Redesign the checkout for mobile. Match the spacing in this screenshot and keep our brand colors. |
| [Code review](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/code/index.md) | Could clicking Pay twice charge a customer twice? Review the checkout code and suggest a fix. Leave the files unchanged. |

**Show the agent what you have in mind.** Tell it who the work is for and what to keep. Share a screenshot or writing sample and point out what you like about it.

PolishUp also checks for **AI slop**, like made-up claims, a card for every sentence or a new dependency for a one-line fix. Your examples help it tell an intentional choice from something worth changing.

PolishUp leaves em dashes and semicolons out of new and revised text. Exact quotes, fixed data and required code syntax stay intact.

## Compatibility

| Agent | Installer ID | In agent chat |
| --- | --- | --- |
| Codex | `codex` | `$polishup review …` |
| Claude Code, OpenCode, Antigravity | `claude`, `opencode`, `antigravity` | `/polishup review …` |
| Cursor | `cursor` | Select PolishUp in the Agent slash menu |
| Oh My Pi | `omp` | `/skill:polishup review …` |
| Gemini CLI, GitHub Copilot | `gemini`, `copilot` | Ask for PolishUp by name |
| Hermes | `hermes` | `/skill polishup`, then describe the task |

Shortcuts vary by app. Hermes requires a trusted project for project installs.

### Native plugins

If you already use the Codex or Claude Code CLI, you can install PolishUp as a plugin from GitHub. Run the command for your agent, then start a new chat.

| Agent | Install | In chat |
| --- | --- | --- |
| Codex | `npx polishup-cli@latest install --plugin --agent codex` | `$polishup:polishup review …` |
| Claude Code | `npx polishup-cli@latest install --plugin --agent claude` | `/polishup:polishup review …` |

Both commands install for your account. For Claude Code, add `--scope project` to install in one project. Add `--dry-run` to preview either command.

### Manual installation

Copy the entire [polishup folder](https://github.com/fachriaziz/polishup/tree/main/skills/polishup) into your agent’s skills directory. The Markdown files work without Node.js. For the OpenCode shortcut, also copy [polishup.md](https://github.com/fachriaziz/polishup/blob/main/.opencode/commands/polishup.md) into your commands directory.

### If PolishUp is missing or appears twice

Open the project where you installed PolishUp and start a new chat. Try the shortcut for your installation method. If you see two copies, check for both a plugin and a standalone skill, or a project install and a personal install. Remove only the copy you no longer need.

### Update or uninstall

Use the same installer you used for setup. For native plugins, replace `install` in the original command with `update` or `uninstall` and keep the other options.

| Installer | Update | Remove |
| --- | --- | --- |
| Skills CLI (project) | `npx skills update polishup -p` | `npx skills remove polishup` |
| PolishUp CLI | `npx polishup-cli@latest update` | `npx polishup-cli@latest uninstall` |

For manual copies, preserve local edits before replacing or removing the skill folder and any command file you added.

## Local tools

These optional checks require Node.js 22 or later. Replace `draft.txt` with the path to your text file.

```sh
npx polishup-cli@latest color check "#222222" "#ffffff"
npx polishup-cli@latest text check draft.txt
```

The [color tools](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/colors.md) check contrast between two colors and can generate palette previews. The [text checker](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#optional-text-check) finds em dashes, semicolons and leftover citation markers. Add `--source original.txt` to check for missing or extra variables like `{name}` in a translation. These checks cannot tell you who wrote the text.

## Development

Clone the repository, then run `npm ci --ignore-scripts` and `npm test`. Edit the skill in `skills/polishup/`. Run `npm run sync` to update the copies for each agent, then run the tests again.

[Privacy](https://github.com/fachriaziz/polishup/blob/main/PRIVACY.md) · [Security](https://github.com/fachriaziz/polishup/blob/main/SECURITY.md) · [Support](https://github.com/fachriaziz/polishup/issues) · [MIT license](https://github.com/fachriaziz/polishup/blob/main/LICENSE) · [Color.js notice](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/scripts/NOTICE.txt)
