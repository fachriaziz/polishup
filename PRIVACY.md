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

## Support

Information you post in [GitHub issues](https://github.com/fachriaziz/polishup/issues) is public and can remain visible after an issue closes. Share only redacted examples. For privacy questions or removal requests, contact the maintainer through GitHub without reposting sensitive details. Follow [the security policy](SECURITY.md) for vulnerabilities.
