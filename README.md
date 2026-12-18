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

Choose your agent, then select **This project** for the current Git repository or **Personal installation** for all projects. Outside a Git repository, **This project** uses the current folder.

If your project has an older CLI installed, use `npx polishup-cli@latest`.

### Install by agent

For a direct install, choose **one** command. Native installs use the agent’s own CLI and your active account.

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

For a personal skill, replace `--scope project` with `--scope user`. Claude Code also supports `--scope project` with `--native`. Add `--dry-run` to preview any command above.

**Other options**

- [Skills CLI](https://skills.sh/docs/cli) · `npx skills add fachriaziz/polishup`
- **Manual** · Copy the [polishup folder](https://github.com/fachriaziz/polishup/tree/main/skills/polishup) into your agent’s skills directory. For the OpenCode shortcut, also copy [polishup.md](https://github.com/fachriaziz/polishup/blob/main/.opencode/commands/polishup.md) into its commands directory.

Start a new chat in your agent and try this prompt.

> Use PolishUp to rewrite “An error occurred during the authentication process” for a sign-in screen. Keep it short and don’t guess what went wrong.

See [Compatibility](#compatibility) for agent shortcuts.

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

PolishUp looks for patterns like made-up claims, a card for every sentence or a new dependency for a one-line fix. Your examples help it tell an intentional choice from something worth changing.

PolishUp leaves em dashes and semicolons out of new and revised text. Exact quotes, fixed data and required code syntax stay intact.

## Compatibility

| Agent | Installer ID | In agent chat |
| --- | --- | --- |
| Codex | `codex` | `$polishup review …` |
| Claude Code, OpenCode, Antigravity | `claude`, `opencode`, `antigravity` | `/polishup review …` |
| Cursor | `cursor` | Select PolishUp in the Agent slash menu |
| Oh My Pi | `omp` | `/skill:polishup review …` |
| Hermes | `hermes` | `/skill polishup`, then describe the task |
| Gemini CLI, GitHub Copilot | `gemini`, `copilot` | Ask for PolishUp by name |

Shortcuts vary by app. Hermes requires a trusted project for project installs.

For personal Google accounts, choose **Antigravity**. [Google moved individual users to Antigravity CLI](https://github.com/google-gemini/gemini-cli/discussions/28017). Gemini CLI remains available for eligible enterprise and API key users.

For native plugins, use `$polishup:polishup review …` in Codex or `/polishup:polishup review …` in Claude Code. In Antigravity, ask for PolishUp by name.

### If PolishUp is missing or appears twice

Open the project where you installed PolishUp and start a new chat. Try the shortcut for your installation method. If you see two copies, check for both a plugin and a standalone skill, or a project install and a personal install. Remove only the copy you no longer need.

### Update or uninstall

Use the same method you used for setup. For native Codex and Claude Code plugins, add `update` or `uninstall` immediately after `polishup-cli` and keep the original flags.

| Installer | Update | Remove |
| --- | --- | --- |
| PolishUp CLI | `npx polishup-cli update` | `npx polishup-cli uninstall` |
| Skills CLI (project) | `npx skills update polishup -p` | `npx skills remove polishup` |
| Native Antigravity | Save local edits and repeat the native install command | `agy plugin uninstall polishup` |
| Hermes Skills Hub | `hermes skills update polishup` | `hermes skills uninstall polishup` |

Check for updates with `npx polishup-cli update --dry-run` for standalone skills or `hermes skills check` for Hermes Hub. Use `agy plugin list` to see installed Antigravity versions.

### Session notices

The PolishUp CLI sets up notices for Codex, Claude Code, OpenCode 2 (terminal), Oh My Pi (interactive sessions) and Gemini CLI. Native Codex and Claude Code plugins include the same check. If you installed with one of these methods, update once to get the hooks.

Antigravity and Hermes support the skill without session notices. Use the update command for your installer.

When a session starts, PolishUp checks for missing core files and looks for a new release on npm at most once a day. It shows each new version once per installation. **No files are updated automatically by PolishUp.**

Hooks require Node.js 22+ and may need host approval. Start project sessions from the project root. Set `POLISHUP_NO_NOTICES=1` before launching your agent to disable notices. Skills CLI and manual copies omit these hooks.

For the native Claude Code plugin, you can [enable automatic updates](https://code.claude.com/docs/en/plugins/install#keep-plugins-updated) in the marketplace settings.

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
