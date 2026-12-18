<h1 align="center"><img src="https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/banner.png" alt="PolishUp" width="680"></h1>

<p align="center">An agent skill that catches vague copy, confusing interfaces and overengineered code.</p>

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

Run one of these commands from your project folder. Choose one installer per destination so updates and removal stay predictable.

**Quick install** with the [Skills CLI](https://skills.sh/docs/cli)

```sh
npx skills add fachriaziz/polishup
```

**Guided setup** with [polishup-cli](https://www.npmjs.com/package/polishup-cli) requires Node.js 22 or later.

```sh
npx polishup-cli@latest
```

Choose your agent and scope, then reload skills or start a new session. Project scope uses the nearest Git root or the current folder. User scope installs for your account.

For a manual install, copy the entire [polishup folder](https://github.com/fachriaziz/polishup/tree/main/skills/polishup) into your agent’s skills directory. The Markdown guidance works without Node.js. For the OpenCode shortcut, also copy the [command file](https://github.com/fachriaziz/polishup/blob/main/.opencode/commands/polishup.md) into your commands directory.

## Showcase

The same photo and brief, two illustrative designs for a fictional running shoe. The revision names the intended use and gives shoppers one primary action.

| Before · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-before.html) | After · [HTML](https://github.com/fachriaziz/polishup/blob/main/assets/readme/hero-after.html) |
| --- | --- |
| ![Road One with a generic headline and competing actions](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-before.png) | ![Road One with a daily running headline and one primary action](https://raw.githubusercontent.com/fachriaziz/polishup/main/assets/readme/hero-after.png) |

[Photo by Marc Kleen on Unsplash](https://unsplash.com/photos/person-running-in-neon-green-sneakers-wD5hNp3O-1g)

## Usage

Ask PolishUp to **create** from a brief, **refine** an existing draft, **redesign** an agreed area or **review** without editing files. The skill loads deeper references as needed.

| Task | Example prompt |
| --- | --- |
| [Writing](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/writing/index.md) | Use PolishUp to rewrite the payment failure message. Explain how to retry. Keep the translation placeholders intact. |
| [UI and UX](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/ui-ux/index.md) | Use PolishUp to redesign the mobile checkout. Follow the attached screenshot for spacing and keep the existing brand colors. |
| [Code](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/code/index.md) | Use PolishUp to review this checkout diff for duplicate charges on retry. Report the risky path and a minimal fix without editing files. |

**Give the agent context.** Describe your audience, goal and constraints. Attach a screenshot, brand guide or sample and say what to borrow. PolishUp flags common AI slop patterns, but your brief sets the visual direction and voice. Its default prose rules exclude em dashes and semicolons except in verbatim quotes, immutable data and required syntax.

## Compatibility

| Agent | Installer ID | In agent chat |
| --- | --- | --- |
| Codex | `codex` | `$polishup review …` |
| Claude Code, OpenCode, Antigravity | `claude`, `opencode`, `antigravity` | `/polishup review …` |
| Cursor | `cursor` | Select PolishUp in the Agent slash menu |
| Oh My Pi | `omp` | `/skill:polishup review …` |
| Gemini CLI, GitHub Copilot | `gemini`, `copilot` | Ask for PolishUp by name |
| Hermes | `hermes` | `/skill polishup`, then describe the task |

Shortcuts vary by client. Native plugins can use namespaced commands. Hermes project skills require a trusted project.

### Native plugins

With the corresponding host CLI installed, the guided installer can register PolishUp directly from GitHub. Pick the command for your agent.

```sh
npx polishup-cli@latest install --plugin --agent codex
npx polishup-cli@latest install --plugin --agent claude
```

Codex uses personal scope. Claude Code also accepts `--scope project`. Add `--dry-run` to preview changes.

Start a new session after installation. Use `$polishup:polishup review …` in Codex or `/polishup:polishup review …` in Claude Code.

### Update or uninstall

Use the installer that created the copy. For native plugins, repeat the original `--plugin`, `--agent` and scope options.

| Installer | Update | Remove |
| --- | --- | --- |
| Skills CLI (project) | `npx skills update polishup -p` | `npx skills remove polishup` |
| PolishUp CLI | `npx polishup-cli@latest update` | `npx polishup-cli@latest uninstall` |

For manual copies, preserve local edits before replacing or removing the skill folder and any command file you added.

## Local tools

Run these optional checks with Node.js 22 or later.

```sh
npx polishup-cli@latest color check "#222222" "#ffffff"
npx polishup-cli@latest text check draft.txt
```

The [color tools](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/colors.md) check supplied colors and can generate palette previews. The [text checker](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/references/tools.md#optional-text-check) flags punctuation and citation residue in a file you provide. Add `--source original.txt` to compare named placeholders. Matches need human judgment and do not establish authorship.

## Development

From a checkout, run `npm ci --ignore-scripts` and `npm test`. Edit the canonical skill under `skills/polishup/`, then run `npm run sync` and repeat the tests.

[Privacy](https://github.com/fachriaziz/polishup/blob/main/PRIVACY.md) · [Security](https://github.com/fachriaziz/polishup/blob/main/SECURITY.md) · [Support](https://github.com/fachriaziz/polishup/issues) · [MIT license](https://github.com/fachriaziz/polishup/blob/main/LICENSE) · [Color.js notice](https://github.com/fachriaziz/polishup/blob/main/skills/polishup/scripts/NOTICE.txt)
