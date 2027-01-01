#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { AGENTS, loadPayload, getManualTarget, getTarget, plan, apply, revision } from './installations.mjs';
import { checkUpdate, forwardedTargetArgs, runNewVersion } from './update.mjs';
import { BACK, createPrompts } from './prompts.mjs';
import { selectSetup, findInstallations, customizeMethods, olderStandalone } from './menu.mjs';
import { syncNotices, noticeStatus } from './notices.mjs';
import { noticesDisabled } from '../hooks/notify.mjs';
import { nativeInventory, managementGroups, installChoices } from './inventory.mjs';
import { PLUGIN_HOSTS, pluginCommands, repository, runPlugins } from './plugins.mjs';
import { discover, recoveryPaths } from './discovery.mjs';
import { syncLive } from './live.mjs';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const metadata = JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8'));
const helpCommand = metadata.private ? 'node "<path-to-polishup>/cli/index.mjs"' : `npx ${metadata.name}`;
const actionTitles = { install: 'Installation', update: 'Update', uninstall: 'Removal' };
const scopeLabel = scope => scope === 'user' ? 'Personal' : 'Project';
const nativeShortcut = agent => ({
  codex: '$polishup:polishup', claude: '/polishup:polishup', hermes: '/polishup',
})[agent] ?? 'Ask for PolishUp by name';
const HELP = `PolishUp ${metadata.version}

Usage: ${helpCommand} [install|update|uninstall|status|live|color|text|search|guide|compare] [options]

  install                  Guided setup (the default for a new installation)
  update                   Update an existing installation
  uninstall                Remove an installation
  status                   Inspect this project and personal installations
  live status              Check the personal browser runtime and show its offline command
  live start <local-url>   Select, preview and annotate a running local website
  live agent <session> ... Check status, listen, watch, pick up, reply, cancel or resolve
  live check               Open and close an isolated browser for a local check
  live install-browser     Download a Playwright browser [chromium|firefox|webkit]
  live start / check       Optional --browser auto|chrome|edge|chromium|firefox|webkit
  --check                  Also compare the CLI version with npm
  color <action>           Check contrast, match tokens or generate colors
  text check <file|->      Scan prose or compare with --source or --baseline
                           Add --guidance for locations or --check-literals with --baseline
  search "<query>"         Find up to three local guide sections
  guide <id> [more-ids...] Read selected sections from search or text --guidance
  compare <before> <after> Compare two saved layout observations

Guided setup recommends a method per agent. Use Customize to change it.
Supplying both --agent and --scope defaults to standalone installation.
Codex, Claude Code, OpenCode 2, Pi, Oh My Pi and Gemini CLI support session notices.
For new standalone project hooks, set POLISHUP_PROJECT_NOTICES=1 during setup.
Set POLISHUP_NO_NOTICES=1 in your agent environment to disable them.

  --agent <id[,id...]>      Select one or more agents (for example codex,claude)
  --scope project|user     Install for this project or your account
  --native                 Use a host manager (${Object.keys(PLUGIN_HOSTS).join(', ')})
  --standalone             Install directly into the skill folder (install only)
  --plugin                 Alias for --native
  --profile <name>         Select an existing Hermes user profile
  --destination <path>     Set a custom manual skill folder (must end in polishup)
  --dry-run                Show changes without writing files
  --replace                Back up and replace modified or unmanaged files
  --plain                  Use numbered text menus without styling
  --no-input               Disable prompts; supply explicit target options
  --help                   Show this help
  --version                Show the installer package version

Examples:
  ${helpCommand}
  ${helpCommand} update --dry-run
  ${helpCommand} update
  ${helpCommand} uninstall
  ${helpCommand} install --plugin --agent codex
  ${helpCommand} install --agent codex,claude --scope project
  ${helpCommand} install --agent manual --destination ./custom/skills/polishup --scope project

${metadata.private
    ? 'Replace <path-to-polishup> with the absolute package directory. Run from the destination project.\nThis build is unpublished; registry updates are disabled.'
    : 'Registry updates are enabled.'}
`;

function parseAgents(value) {
  if (value === undefined) return [];
  const agents = value.split(',').map(item => item.trim());
  if (!agents.length || agents.some(agent => !agent)) throw new Error('Use comma-separated agent IDs without empty entries.');
  const unknown = agents.filter(agent => !Object.hasOwn(AGENTS, agent));
  if (unknown.length) throw new Error(`Unknown agent: ${unknown.join(', ')}. Choose --agent ${Object.keys(AGENTS).join(', ')}.`);
  if (new Set(agents).size !== agents.length) throw new Error('List each agent only once in --agent.');
  return agents;
}

function groupTargets(targets) {
  const groups = new Map();
  for (const target of targets) {
    const key = path.resolve(target.skillDir);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(target);
  }
  return [...groups.values()];
}

function fileWarning(state) {
  const missing = state.changed.filter(file => !Object.hasOwn(state.hashes, file));
  const warnings = [];
  if (missing.length) {
    const first = missing.includes('SKILL.md') ? 'SKILL.md' : missing[0];
    const label = /^[\w./-]{1,80}$/.test(first) ? first : 'managed file';
    warnings.push('Missing ' + label + (missing.length > 1 ? ' +' + (missing.length - 1) : ''));
  }
  if (state.changed.length > missing.length || state.extra.length || state.commandChanged) warnings.push('Local changes');
  return warnings.join(' / ');
}

function showDiscovery(target, hashes, details = false) {
  for (const copy of discover(target, hashes)) {
    const warning = !copy.identical && !copy.lower;
    if (!details && !warning) continue;
    const status = copy.error ? `unknown: ${copy.error}`
      : `${copy.version ? 'managed package ' + copy.version : 'unmanaged'} | ${copy.revision.slice(0, 12)} | ${copy.identical ? 'identical' : 'different'}`;
    console.log(`  ${warning ? 'Warning' : 'Also present'} (${AGENTS[target.agent]}, ${copy.scope}): ${copy.skillDir || ''} | ${status}. ${copy.reason}`);
  }
}

function projectNoticesEnabled(target) {
  return target.scope !== 'project' || process.env.POLISHUP_PROJECT_NOTICES === '1';
}

function installedNoticeStatus(target) {
  const status = noticeStatus(target);
  return status === 'needs repair' && !projectNoticesEnabled(target) ? 'project opt-in required' : status;
}

function notices(target, action, preview = false, onChange) {
  if (action !== 'uninstall' && !projectNoticesEnabled(target)) return;
  if (metadata.private && action !== 'uninstall') return;
  try {
    const file = syncNotices(target, action === 'uninstall', preview, onChange);
    if (file && preview) console.log(`  Session notices (${action === 'uninstall' ? 'remove' : 'check npm daily'}): ${file}`);
  } catch (error) {
    console.error(`  Session notices skipped for ${AGENTS[target.agent]}: ${error.message}`);
  }
}

function showRecovery(target) {
  for (const location of recoveryPaths(target)) console.log(`  Recovery: ${location}`);
}

async function showInstallerCheck() {
  const release = await checkUpdate(metadata);
  const result = release.kind === 'newer' ? 'available on npm: ' + release.version
    : release.kind === 'local' ? 'local build, npm skipped' : 'no newer CLI reported';
  console.log(`PolishUp CLI ${metadata.version} | ${result}`);
}

async function main() {
  if (process.argv[2] === 'live') {
    const { runLive } = await import('./live-runtime.mjs');
    await runLive(process.argv.slice(3));
    return;
  }
  if (process.argv[2] === 'compare') {
    const { runCli } = await import('../skills/polishup/scripts/layout.mjs');
    process.exitCode = runCli(process.argv.slice(3));
    return;
  }
  if (['search', 'guide'].includes(process.argv[2])) {
    const { runCli } = await import('../skills/polishup/scripts/guides.mjs');
    process.exitCode = runCli(process.argv.slice(2));
    return;
  }
  if (process.argv[2] === 'text') {
    const { runCli } = await import('../skills/polishup/scripts/text.mjs');
    process.exitCode = await runCli(process.argv.slice(3));
    return;
  }
  if (process.argv[2] === 'color') {
    const { runCli } = await import('../skills/polishup/scripts/color.mjs');
    process.exitCode = await runCli(process.argv.slice(3));
    return;
  }
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    agent: { type: 'string' }, scope: { type: 'string' }, profile: { type: 'string' }, destination: { type: 'string' }, 'dry-run': { type: 'boolean' },
    replace: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean' },
    plain: { type: 'boolean' }, 'no-input': { type: 'boolean' }, plugin: { type: 'boolean' }, native: { type: 'boolean' }, standalone: { type: 'boolean' }, check: { type: 'boolean' },
  } });
  let action = positionals[0] || 'install';
  if (positionals.length > 1 || !['install', 'update', 'uninstall', 'status'].includes(action)) throw new Error(`Unknown command: ${positionals.join(' ')}. Run polishup --help.`);
  if (values.check && action !== 'status') throw new Error('--check requires status.');
  if (values.help) { console.log(HELP); return; }
  if (values.version) { console.log(metadata.version); return; }
  if (values.standalone && (values.native || values.plugin)) throw new Error('Choose either --standalone or --native.');
  if (values.standalone && action !== 'install') throw new Error('--standalone applies to install only.');
  let agents = parseAgents(values.agent);
  if (values.profile && agents.length === 0) agents = ['hermes'];
  if (values.destination && agents.length === 0) agents = ['manual'];
  if (values.scope && !['project', 'user'].includes(values.scope)) throw new Error('Choose --scope project or user.');
  if (values.profile && !agents.includes('hermes')) throw new Error('--profile only applies to Hermes targets.');
  if (values.profile && values.scope && values.scope !== 'user') throw new Error('--profile requires --scope user.');
  if (values.profile && !values.scope) values.scope = 'user';
  if (values.destination && agents.length && !agents.includes('manual')) throw new Error('--destination requires --agent manual.');
  const ui = await createPrompts({ plain: values.plain, noInput: values['no-input'] });
  const nativeTarget = (agent, scope) => ({ ...getTarget({ agent, scope }), native: true });
  function previewRuntime(targets) {
    let plan;
    try {
      plan = syncLive(targets, action, metadata, undefined, { dryRun: true });
    } catch (error) {
      ui.field('Live runtime', 'Preview unavailable. ' + error.message, 'yellow');
      if (values['dry-run']) process.exitCode = 1;
      return;
    }
    if (!plan) return;
    const detail = plan.consumers ? 'shared personal setup' : 'after active sessions close';
    ui.field('Live runtime', plan.kind + ' · ' + detail);
  }
  function updateRuntime(targets) {
    try {
      const state = syncLive(targets, action, metadata);
      if (!state) return;
      ui.field('Live runtime', state.consumers ? state.version + ' · shared personal setup' : 'Released');
      if (action !== 'uninstall' && state.launcher) ui.field('Offline status', 'node "' + state.launcher + '" status');
    } catch (error) {
      ui.field('Live runtime', 'Check setup. ' + error.message, 'yellow');
      process.exitCode = 1;
    }
  }

  try {
    ui.intro('PolishUp', metadata.version, 'Help your AI agent improve writing, design and code.', 'https://github.com/' + repository);
    const inspectHosts = async options => {
      let announced = false;
      const timer = ui.interactive && setTimeout(() => {
        ui.field('', 'Checking installed plugins…');
        announced = true;
      }, 600);
      try { return await nativeInventory(options); }
      finally {
        if (timer) clearTimeout(timer);
        if (announced) ui.gap();
      }
    };
    const nativePlugins = async (selected, scope, inventory) => {
      if (!inventory && (values.profile || values.destination || values.replace)) throw new Error('--profile, --destination, and --replace do not apply to native plugins. The host manages plugin locations and conflicts.');
      // Explicit previews remain usable without a host executable.
      for (const agent of selected) pluginCommands(agent, action, scope);
      const hosts = inventory || await nativeInventory({ agents: selected, scope, probe: !values['dry-run'] });
      const operations = selected.map(agent => {
        if (hosts.unknown.includes(agent)) throw new Error(hosts.warnings.find(line => line.startsWith(agent + ':')));
        if (!values['dry-run'] && !hosts.available.includes(agent)) throw new Error(PLUGIN_HOSTS[agent] + ': no compatible CLI found outside the project. Check PATH or use the host manager.');
        const installed = hosts.entries.find(row => row.agent === agent && row.scope === scope);
        if (action === 'install') {
          const folder = getTarget({ agent, scope }).skillDir;
          if (fs.existsSync(folder) && !(installed && agent === 'hermes')) throw new Error(agent + ': existing skill folder at ' + folder + '. Review it before switching to native.');
          if (installed && agent !== 'antigravity') throw new Error(agent + ': already installed. Use Update or enable it in the host.');
        }
        if (action !== 'install' && !installed && !values['dry-run']) throw new Error(agent + ': no verified native installation. Check the host manager.');
        if (action === 'update' && installed?.disabled && agent === 'codex') throw new Error('Codex plugin disabled. Update it in the host to preserve your settings.');
        return { agent, commands: pluginCommands(agent, action, scope, process.env, hosts.registered.includes(agent)) };
      });
      const preview = values['dry-run'];
      ui.section(preview ? 'Native command preview' : 'Host plugin manager', scopeLabel(scope));
      for (const { agent, commands } of operations) {
        ui.field(AGENTS[agent], actionTitles[action], 'cyan');
        if (preview) for (const args of commands) ui.field('', `${agent === 'antigravity' ? 'agy' : agent} ${args.join(' ')}`);
      }
      for (const agent of selected) {
        for (const location of ['project', 'user']) {
          try {
            const standalone = getTarget({ agent, scope: location }).skillDir;
            if (fs.existsSync(standalone)) ui.field('Standalone copy', `${AGENTS[agent]} (${scopeLabel(location)}) ${standalone}`, 'yellow');
          } catch (error) { ui.field('Standalone check', error.message, 'yellow'); }
        }
      }
      if (!inventory) previewRuntime(selected.map(agent => nativeTarget(agent, scope)));
      if (values['dry-run']) { console.log('Dry run: no native changes were made.'); return; }
      ui.gap();
      ui.close();
      const completed = [];
      try {
        await runPlugins({ agents: selected, action, scope, registered: hosts.registered }, {
          env: values.plain ? { ...process.env, NO_COLOR: '1' } : process.env,
          report: (agent, args, status) => {
            if (status !== 'completed') ui.field(AGENTS[agent], `${status}. ${args.join(' ')}`, 'yellow');
          },
          onComplete: agent => completed.push(nativeTarget(agent, scope)),
        });
      } finally { updateRuntime(completed); }
      if (!inventory) {
        ui.section(actionTitles[action] + ' complete', scopeLabel(scope));
        for (const agent of selected) ui.field(AGENTS[agent], 'Native plugin', 'green');
      }
      if (!inventory && action !== 'uninstall') {
        ui.section('Use PolishUp');
        ui.field('', 'Start a new chat and use the shortcut below.');
        for (const agent of selected) {
          ui.field(AGENTS[agent], nativeShortcut(agent), 'cyan');
        }
      }
    };
    if (action !== 'status' && (values.plugin || values.native)) {
      if (!agents.length) {
        if (!ui.interactive) throw new Error(`Supply --agent for native setup (${Object.keys(PLUGIN_HOSTS).join(', ')}).`);
        agents = [await ui.choose('Choose a plugin host', Object.entries(PLUGIN_HOSTS).map(([value, label]) => ({ value, label })))];
      }
      await nativePlugins(agents, values.scope || 'user');
      return;
    }
    const request = { action, explicitAction: positionals.length > 0 || values.standalone, agents: [...agents], values: { ...values } };
    let inventory;
    if (action === 'status' || (ui.interactive && !agents.length && !values.destination)) {
      if (action === 'status' && (values.destination || agents.includes('manual'))) throw new Error('Custom paths are outside automatic discovery.');
      inventory = values.native || values.plugin ? { installations: [], issues: [], external: [] }
        : findInstallations({ scope: values.scope, profile: values.profile, agents });
      const match = ({ target }) => (!agents.length || agents.includes(target.agent)) && (!values.scope || target.scope === values.scope);
      const native = await inspectHosts({ agents, scope: values.scope, profile: values.profile, probe: action === 'status' && Boolean(values.native || values.plugin) });
      inventory.issues = inventory.issues.filter(match);
      inventory.warnings = native.warnings;
      inventory.installations = inventory.installations.filter(match);
      inventory.installations.push(...native.entries.map(target => ({ target, native: true })).filter(match));
      if (!inventory.installations.length && ['update','uninstall'].includes(action)) {
        throw new Error('No verified installation to manage. Check status or use the original installer.');
      }
      if (action === 'status') {
        if (native.unknown.length) process.exitCode = 1;
        if (!inventory.installations.length) console.log(inventory.issues.length || inventory.warnings.length
          ? 'Some installations could not be verified.' : 'No installations found.');
        if (values.check) await showInstallerCheck();
      }
    }
    let draft, review;
    while (true) {
      const selection = action === 'status' ? { ...inventory, action: 'details' } :
        review?.selection ?? await selectSetup({ ...request, inventory, ui, resume: draft, bundledVersion: metadata.version });
      if (selection.action === 'exit') return;
      if (selection.action === 'details') {
        const noticeStates = new Map(selection.installations.filter(row => !row.native)
          .map(row => [row, installedNoticeStatus(row.target)]));
        const repairs = selection.installations.filter(row => noticeStates.get(row) === 'needs repair');
        if (action !== 'status') {
          ui.section('Installations');
          if (!selection.installations.length) ui.field('', selection.issues.length || selection.warnings.length
            ? 'Some installations could not be verified.' : 'No installations found.');
          for (const scope of ['user', 'project']) {
            const rows = selection.installations.filter(item => item.target.scope === scope);
            if (!rows.length) continue;
            ui.field('', scope === 'user' ? 'Personal' : 'This project', 'cyan');
            for (const row of rows) {
              const { target, native, state } = row;
              const label = AGENTS[target.agent] + (target.profile ? ' / ' + target.profile : '');
              const older = olderStandalone(row, metadata.version);
              const warning = native ? '' : fileWarning(state);
              ui.field(label, (native ? 'Native      ' : 'Standalone  ') +
                (native ? target.version || 'Unknown version' : state.receipt.version) +
                (older ? '  Older than bundled ' + metadata.version : '') +
                (target.disabled ? '  Disabled' : repairs.includes(row) ? '  Hook needs repair' : '') +
                (warning ? '  ' + warning : ''),
                target.disabled || repairs.includes(row) || older || warning ? 'yellow' : 'green');
            }
          }
          const problems = inventory.warnings.length + selection.issues.length;
          if (problems && selection.installations.length) ui.field('', 'Some checks failed. Choose View details.', 'yellow');
          if (inventory.external.length) ui.field('', 'External skills found. Choose View details.');
          ui.gap();
          const next = await ui.choose('Status', [
            { value: 'details', label: 'View details' },
            { value: 'check', label: 'Check for updates', hint: 'PolishUp CLI on npm' },
            { value: 'back', label: 'Back' },
          ], { back: true });
          draft = undefined;
          if (next === BACK || next === 'back') continue;
          if (next === 'check') {
            try {
              await showInstallerCheck();
            } catch (error) { console.error(error.message); }
            continue;
          }
        }
        if (action !== 'status') {
          ui.section('Installation details');
          ui.field('Installer', 'PolishUp ' + metadata.version, 'cyan');
          if (!selection.installations.length && !selection.issues.length && !inventory.warnings.length) {
            ui.field('Checked', 'Personal and current project');
          }
        }
        for (const warning of inventory.warnings) {
          if (action === 'status') console.error(warning);
          else ui.field('', warning, 'yellow');
        }
        for (const file of inventory.external) console.log(`External skill (managed separately): ${file}`);
        for (const issue of selection.issues) console.error(`Needs attention: ${issue.target.skillDir}: ${issue.error.message}`);
        for (const row of selection.installations) {
          const { target, state, native } = row;
          const status = noticeStates.get(row);
          const noticeLabel = status !== 'configured' ? status : noticesDisabled()
            ? 'configured (disabled in this environment)' : 'configured (host approval and execution unverified)';
          if (action !== 'status') {
            ui.field(AGENTS[target.agent], (native ? 'Native' : 'Standalone') + ' / ' +
              (target.scope === 'user' ? 'Personal' : 'Project') + ' / ' +
              (native ? target.version || 'Unknown version' : state.receipt.version), 'cyan');
            if (native) {
              ui.field('Manager', PLUGIN_HOSTS[target.agent] + (target.disabled ? ' (disabled)' : ''));
            } else {
              ui.field('Folder', target.skillDir);
              ui.field('Session notices', noticeLabel);
              const warning = fileWarning(state);
              ui.field('Files', warning || 'Verified', warning ? 'yellow' : 'green');
              if (warning) ui.field('', 'Save local edits before updating this installation.');
              if (target.commandFile) ui.field('Command', state.commandStatus);
              showDiscovery(target, state.hashes, true);
              showRecovery(target);
            }
            continue;
          }
          if (native) {
            console.log(`${AGENTS[target.agent]} | ${target.scope} | native | ${target.version || 'unknown version'}${target.disabled ? ' | disabled' : ''}`);
            continue;
          }
          const warning = fileWarning(state);
          const age = olderStandalone(row, metadata.version) ? ' | older than bundled ' + metadata.version : '';
          console.log(`${AGENTS[target.agent]} | ${target.scope}${target.profile ? ` | profile ${target.profile}` : ''} | ${state.receipt.version} | standalone${age}`);
          console.log(`  ${target.skillDir} | revision ${revision(state.hashes).slice(0, 12)} | notices: ${noticeLabel}`);
          if (target.commandFile) console.log(`  OpenCode command: ${state.commandStatus}`);
          showDiscovery(target, state.hashes, true);
          showRecovery(target);
          console.log(warning ? '  ' + warning + '. Save local edits before updating this installation.' :
            '  Managed files match their installation record.');
        }
        for (const { target } of selection.issues) if (target.stateRoot) showRecovery(target);
        if (action === 'status') {
          if (selection.issues.length) process.exitCode = 1;
          return;
        }
        ui.gap();
        const next = await ui.choose('Next action', [
          { value: 'back', label: 'Back' },
          ...(!values['dry-run'] && repairs.length ? [{ value: 'repair', label: 'Repair missing or outdated session hooks' }] : []),
          { value: 'exit', label: 'Exit' },
        ], { back: true });
        if (next === 'repair') {
          const targets = await ui.multi('Select hooks to repair', repairs.map(({ target }) => ({
            value: target, label: `${AGENTS[target.agent]} (${target.scope})`, hint: target.skillDir,
          })), { back: true });
          if (targets === BACK) { draft = undefined; continue; }
          for (const target of targets) {
            notices(target, 'install');
            if (noticeStatus(target) !== 'configured') process.exitCode = 1;
          }
        }
        if (next === BACK || next === 'back') { draft = undefined; continue; }
        if (selection.issues.length) process.exitCode = 1;
        return;
      }
      action = selection.action;
      if (selection.selected) {
        for (const { state } of selection.selected) {
          if (state?.consumers.length > 1) console.log('Shared files: ' + state.consumers.map(c => AGENTS[c.agent]).join(', '));
        }
        const groups = managementGroups(selection.selected);
        selection.agents = groups[0].agents;
        if (groups.length > 1 || groups[0].native) {
          ui.section('Review ' + actionTitles[action].toLowerCase());
          for (const group of groups) {
            ui.field(group.agents.map(agent => AGENTS[agent]).join(', '),
              [group.native ? 'Native' : 'Standalone', scopeLabel(group.scope), group.profile].filter(Boolean).join(' / '));
          }
          if (groups.some(group => group.native && group.agents.includes('antigravity')) && action === 'update') {
            console.log(`Antigravity requires a reinstall. Save local changes and run ${helpCommand} install --native --agent antigravity.`);
            if (groups.length === 1) return;
          }
          previewRuntime(selection.selected
            .filter(({ native, target }) => !(action === 'update' && native && target.agent === 'antigravity'))
            .map(({ native, target }) => native ? nativeTarget(target.agent, target.scope) : target));
          if (!values['dry-run']) {
            const decision = await ui.choose(action === 'uninstall' ? 'Remove selected installations?' : 'Update selected installations?', [
              { value: 'cancel', label: 'Cancel' }, { value: 'continue', label: action === 'uninstall' ? 'Remove' : 'Update' },
            ], { back: true });
            if (decision === BACK) { draft = selection; continue; }
            if (decision !== 'continue') return;
          }
          ui.close();
          const { spawnSync } = await import('node:child_process');
          for (const group of groups) {
            if (action === 'update' && group.native && group.agents.includes('antigravity')) continue;
            const args = [process.argv[1], action, '--agent', group.agents.join(','), '--scope', group.scope, '--no-input'];
            if (group.native) args.push('--native');
            if (group.profile) args.push('--profile', group.profile);
            if (values.plain) args.push('--plain');
            if (values['dry-run']) args.push('--dry-run');
            const result = spawnSync(process.execPath, args, { stdio: 'inherit', shell: false });
            if (result.status !== 0) {
              console.error(`Incomplete: ${group.agents.join(', ')} (${group.scope}). Check status before retrying.`);
              process.exitCode = 1;
              if (result.signal || result.status === 130) break;
            }
          }
          return;
        }
      }
      agents = selection.agents;
      const scope = selection.scope;
      values.profile = selection.profile;
      values.destination = selection.destination;
      const guided = action === 'install' && ui.interactive && selection.canGoBack && !values.standalone && !values.replace;
      const compact = ui.interactive && selection.canGoBack && !values['dry-run'];
      const details = !compact || review?.details;
      const commands = [];
      let nativeAgents = [], choices = [];
      if (action === 'install') {
        const hosts = review?.hosts ?? await inspectHosts({ agents, scope, profile: values.profile, probe: guided, preview: values['dry-run'] });
        review ??= { selection, hosts, overrides: new Map() };
        try {
          choices = installChoices(agents, scope, hosts, { profile: values.profile, standalone: !guided });
        } catch (error) {
          if (!compact) throw error;
          const next = await ui.choose(error.message, [
            { value: 'back', label: 'Back' }, { value: 'retry', label: 'Retry' },
          ], { back: true });
          if (next === 'retry') review.hosts = undefined;
          else { review = undefined; draft = selection; }
          continue;
        }
        if (compact) ui.section('Review installation', scope === 'user' ? 'Personal' : 'This project');
        const method = row => review.overrides.get(row.agent) || row.method;
        for (const row of choices) {
          if (guided && inventory?.installations.some(item => item.target.agent === row.agent && item.target.scope !== scope)) {
            console.log(AGENTS[row.agent] + ': also installed in another scope. Both copies may appear in this project.');
          }
          if (compact) {
            const label = { native: 'Native', standalone: 'Standalone', keep: row.reason }[method(row)];
            ui.field(AGENTS[row.agent], label, row.method === 'keep' ? undefined : 'cyanBright');
          }
          if (!compact && (guided || row.method === 'keep')) console.log(AGENTS[row.agent] + ' | ' + method(row) + ' | ' +
            (review.overrides.has(row.agent) ? 'Custom selection' : row.reason));
        }
        nativeAgents = choices.filter(row => method(row) === 'native').map(row => row.agent);
        agents = choices.filter(row => method(row) === 'standalone').map(row => row.agent);
        if (compact && nativeAgents.length) ui.field('Source', 'github.com/' + repository);
        else if (nativeAgents.length) console.log('  Native source: github.com/' + repository + (values['dry-run'] ? ' (manager compatibility checked on install)' : ''));
        if (compact && details) for (const agent of nativeAgents) {
          for (const args of pluginCommands(agent, action, scope, process.env, hosts.registered.includes(agent))) {
            commands.push((agent === 'antigravity' ? 'agy' : agent) + ' ' + args.join(' '));
          }
        }
        if (!agents.length && !nativeAgents.length) {
          ui.section('No changes needed');
          ui.field('', 'To refresh an installation, choose Update in PolishUp.');
          return;
        }
      } else if (compact) {
        ui.section(action === 'update' ? 'Review update' : 'Review removal', scope === 'user' ? 'Personal' : 'This project');
      }
      const nativeOption = choices.some(row => row.customizable);
      if (values.profile && !agents.includes('hermes')) throw new Error('--profile requires Hermes in the selected --agent list.');
      if (values.destination && !agents.includes('manual')) throw new Error('--destination requires --agent manual.');
      const payload = loadPayload(packageRoot);
      const entries = [];
      for (const agent of agents) {
        try { entries.push({ targets: [agent === 'manual'
          ? getManualTarget({ destination: values.destination, scope })
          : getTarget({ agent, scope, profile: agent === 'hermes' ? values.profile : undefined })] }); }
        catch (error) { entries.push({ targets: [], label: `${AGENTS[agent]} (${scope})`, error }); }
      }
      for (const group of groupTargets(entries.flatMap(entry => entry.targets))) {
        try {
          if (group.some(item => item.storageGroup !== group[0].storageGroup)) {
            throw new Error('These agents resolve to the same folder with incompatible ownership. Select one or configure separate homes.');
          }
          const operation = plan(group[0], payload, action, { selectedConsumers: group.map(target => target.consumer) });
          entries.push({ targets: group, operation });
        } catch (error) { entries.push({ targets: group, error }); }
      }
      const prepared = entries.filter(entry => entry.operation || entry.error);
      const valid = prepared.filter(entry => entry.operation);
      const failedBeforeApply = prepared.filter(entry => entry.error);
      if (!compact) ui.section(values['dry-run'] ? actionTitles[action] + ' preview' : actionTitles[action] + ' plan', scopeLabel(scope));
      if (compact && action === 'install') {
        const hooks = [...nativeAgents.filter(id => ['claude', 'codex'].includes(id)),
          ...valid.flatMap(entry => entry.targets.filter(item => projectNoticesEnabled(item) && noticeStatus(item) !== 'not supported').map(item => item.agent))];
        if (hooks.length) ui.field('Update notices', hooks.map(id => AGENTS[id]).join(', ') + ' (may require hook approval)');
        if (commands.length) {
          ui.section('Commands to run');
          for (const command of commands) ui.field('', command, 'cyan');
        }
      }
      for (const entry of failedBeforeApply) ui.field(entry.label || entry.targets.map(target => AGENTS[target.agent]).join(' + '),
        'failed to prepare. ' + entry.error.message, 'red');
      for (const entry of valid) {
        const { operation, targets } = entry;
        const names = targets.map(target => AGENTS[target.agent]).join(' + ');
        const target = operation.target;
        if (compact && details) {
          ui.section(names, 'Files');
          ui.field('Folder', target.skillDir);
          ui.field('Version', (operation.current.receipt?.version || 'New install') + ' → ' + payload.version);
          for (const item of targets) notices(item, action, true);
        } else if (details && values['dry-run']) {
          for (const item of targets) notices(item, action, true);
          console.log(`${names} | ${operation.kind} | ${target.agent === 'hermes' && target.profile ? `profile ${target.profile} | ` : ''}${target.skillDir}`);
          console.log(`  Installed: ${operation.current.receipt?.version || (operation.current.exists ? 'unmanaged' : 'not installed')} | Bundled: ${payload.version} (${payload.revision.slice(0, 12)})`);
        } else if (details) {
          ui.field(names, operation.kind === 'none' ? 'No file changes' : actionTitles[action], 'cyan');
          ui.field('Folder', target.skillDir);
          if (action !== 'uninstall') ui.field('Version', payload.version);
        } else if (action !== 'install' || operation.current.exists || target.agent === 'manual' || target.profile) {
          ui.field(names, target.skillDir);
        }
        if (operation.conflicts.length) ui.field('Conflicts', operation.conflicts.join(', '), 'yellow');
        for (const noteTarget of targets.filter(item => item.discoveryNote)) ui.field(AGENTS[noteTarget.agent], noteTarget.discoveryNote, 'yellow');
        for (const consumer of operation.current.consumers) {
          if (!targets.some(item => item.agent === consumer.agent && item.scope === consumer.scope && item.profile === consumer.profile)) {
            ui.field('Shared with', `${AGENTS[consumer.agent]} (${scopeLabel(consumer.scope)}${consumer.profile ? `, ${consumer.profile}` : ''})`);
          }
        }
        if (target.commandFile && details) ui.field('OpenCode command', `${target.commandFile} (${operation.current.commandStatus})`);
        if (values['dry-run']) for (const location of recoveryPaths(target)) ui.field('Recovery', location);
        if (action !== 'uninstall') for (const item of targets) showDiscovery(item, payload.hashes);
      }

      const previewSelected = replace => previewRuntime([
        ...nativeAgents.map(agent => nativeTarget(agent, scope)),
        ...valid.filter(({ operation }) => !operation.conflicts.length || replace)
          .flatMap(entry => entry.targets),
      ]);
      if (values['dry-run']) previewSelected(values.replace);
      if (action === 'update' && valid.length) {
        const release = await checkUpdate(metadata);
        if (release.kind === 'local') console.log('Local build: checking bundled files. Public registry updates are disabled until publication.');
        if (release.kind === 'newer') {
          console.log(`Installer ${release.version} is available.`);
          if (values['dry-run']) {
            console.log('Dry run: the preview covers the bundled version only. The newer package was not downloaded or executed.');
            if (failedBeforeApply.length) process.exitCode = 1;
            return;
          }
          if (ui.interactive && selection.canGoBack) {
            const choice = await ui.choose(`Download and run PolishUp ${release.version} from npm?`, [
              { value: 'update', label: 'Continue with update' },
              { value: 'cancel', label: 'Cancel' },
            ], { back: true });
            if (choice === BACK) { draft = selection; continue; }
            if (choice === 'cancel') { console.log('Cancelled. No files changed.'); return; }
          }
          const forwarded = forwardedTargetArgs({ agents, scope, profile: values.profile, destination: values.destination,
            replace: values.replace, plain: values.plain, noInput: values['no-input'] });
          ui.close();
          await runNewVersion(release.version, forwarded);
          return;
        }
      }
      if (values['dry-run']) {
        if (nativeAgents.length) await nativePlugins(nativeAgents, scope, review.hosts);
        for (const entry of valid) apply(entry.operation, { dryRun: true });
        console.log('Dry run: no files were written.');
        if (failedBeforeApply.length) process.exitCode = 1;
        return;
      }
      let replace = values.replace || false;
      if (!replace && valid.some(entry => entry.operation.conflicts.length) && ui.interactive) {
        const choice = await ui.choose('Local changes require a decision', [
          { value: 'replace', label: 'Back up and replace/remove conflicting targets' },
          { value: 'skip', label: 'Skip conflicting targets' },
          { value: 'cancel', label: 'Cancel' },
        ], { back: selection.canGoBack, initialValue: 'skip' });
        if (choice === BACK) { review = undefined; draft = selection; continue; }
        if (choice === 'cancel') { console.log('Cancelled. No files changed.'); return; }
        replace = choice === 'replace';
      }
      previewSelected(replace);
      const pending = valid.filter(entry => entry.operation.kind !== 'none' && (!entry.operation.conflicts.length || replace));
      if (ui.interactive && selection.canGoBack && (pending.length || failedBeforeApply.length || nativeOption)) {
        ui.gap();
        const choice = await ui.choose(action === 'uninstall' ? 'Remove selected installations?' :
          action === 'update' ? 'Update selected installations?' : 'Install PolishUp?', [
          ...(action === 'uninstall' ? [{ value: 'cancel', label: 'Cancel' }] : []),
          ...(pending.length || nativeAgents.length ? [{ value: 'apply', label: action === 'uninstall' ? 'Remove' : action === 'update' ? 'Update' : 'Install' }] : []),
          ...(nativeOption ? [{ value: 'customize', label: 'Customize', hint: 'Choose the installation method per agent' }] : []),
          ...(action === 'install' ? [{ value: 'details', label: details ? 'Hide details' : 'View details' }] : []),
          ...(action !== 'uninstall' ? [{ value: 'cancel', label: 'Cancel' }] : []),
        ], { back: true, initialValue: action === 'uninstall' || failedBeforeApply.length ? 'cancel' : undefined });
        if (choice === 'details') { review.details = !review.details; continue; }
        if (choice === BACK) {
          if (review?.details) { review.details = false; continue; }
          review = undefined; draft = selection; continue;
        }
        if (choice === 'customize') {
          review.details = false;
          await customizeMethods(ui, choices, review.overrides);
          continue;
        }
        if (choice === 'cancel') {
          console.log('Cancelled. No files changed.'); return;
        }
      }
      if (nativeAgents.length) {
        await nativePlugins(nativeAgents, scope, review.hosts);
      }
      ui.section(actionTitles[action] + ' results', scopeLabel(scope));
      const shortcuts = [];
      const completed = [];
      for (const agent of nativeAgents) {
        ui.field(AGENTS[agent], 'Installed (native)', 'green');
        shortcuts.push([agent, nativeShortcut(agent)]);
      }
      let failed = failedBeforeApply.length > 0;
      let hookChanges = 0;
      let changed = 0, unchanged = 0, skipped = 0, failedCount = failedBeforeApply.length;
      for (const entry of valid) {
        const { operation, targets } = entry;
        const names = targets.map(target => AGENTS[target.agent]).join(' + ');
        if (operation.kind === 'none') {
          unchanged++;
          ui.field(names, action === 'uninstall' ? 'Already absent' : 'Already installed', 'dim');
        } else if (operation.conflicts.length && !replace) {
          ui.field(names, 'Skipped (unapproved changes)', 'yellow');
          failed = true;
          skipped++;
          continue;
        } else {
          try {
            const result = apply(operation, { replace });
            changed++;
            ui.field(names, action === 'uninstall' ? result.detached ? 'Removed from agent (shared files kept)' : 'Removed' :
              operation.current.exists ? 'Updated and verified' : 'Installed and verified', 'green');
            if (result.backup) ui.field('Backup', result.backup);
          } catch (error) {
            ui.field(names, 'Failed. ' + error.message, 'red');
            failed = true;
            failedCount++;
            continue;
          }
        }
        completed.push(...targets);
        for (const target of targets) notices(target, action, false, () => { hookChanges++; });
        if (action !== 'uninstall') for (const target of targets) shortcuts.push([target.agent, target.invocation]);
      }
      updateRuntime(completed);
      const totals = Object.entries({ changed: changed + nativeAgents.length, unchanged, skipped, failed: failedCount });
      if (totals.filter(([, count]) => count > 0).length > 1 || failed) {
        ui.field('Summary', totals.filter(([, count]) => count > 0).map(([label, count]) => `${count} ${label}`).join(' · '));
      }
      if (hookChanges) ui.field('Session notices', `${hookChanges} ${action === 'uninstall' ? 'removed' : 'configured'}`);
      if (shortcuts.length) {
        ui.section('Use PolishUp');
        ui.field('', 'Start a new chat and use the shortcut below.');
        for (const [agent, shortcut] of shortcuts) ui.field(AGENTS[agent], shortcut, 'cyan');
      }
      if (failed) process.exitCode = 1;
      return;
    }
  } finally { ui.close(); }
}

main().catch(error => {
  if (process.argv[2] === 'color') {
    if (process.argv.includes('--json')) console.log(JSON.stringify({ schemaVersion: 1,
      operation: `color.${process.argv[3] || 'unknown'}`, toolVersion: metadata.version,
      status: 'error', message: error.message }));
    else console.error(`PolishUp: ${error.message}`);
    process.exitCode = 2;
    return;
  }
  console.error(`PolishUp: ${error.message}`);
  process.exitCode = error.message === 'Cancelled.' ? 130 : 1;
}).finally(async () => {
  // Windows console reads can survive readline cleanup after revisiting prompts.
  // Finish only after the command and its output are complete, including updater children.
  if (process.platform === 'win32' && process.stdin.isTTY) {
    await Promise.all([process.stdout, process.stderr].map(stream => new Promise(resolve => {
      if (stream.destroyed || !stream.writable) resolve();
      else stream.write('', resolve);
    })));
    process.exit(process.exitCode ?? 0);
  }
});
