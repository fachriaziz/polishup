import fs from 'node:fs';
import os from 'node:os';
import { AGENTS, compareVersions, getTarget, getManualTarget, inspect } from './installations.mjs';
import { projectRootFor, hermesProfiles } from './hosts.mjs';
import { BACK } from './prompts.mjs';
import { detectHarnesses } from './detection.mjs';

const contextFor = context => ({ cwd: process.cwd(), home: os.homedir(), env: process.env, platform: process.platform, ...context });

export function olderStandalone(entry, bundledVersion) {
  return !entry.native && bundledVersion && compareVersions(entry.state.receipt.version, bundledVersion) < 0;
}

export function findInstallations(context = {}) {
  const options = contextFor(context);
  const installations = [], issues = [], seen = new Set(), failedPaths = new Set(), external = new Set();
  for (const agent of Object.keys(AGENTS).filter(agent => agent !== 'manual')) {
    for (const scope of options.scope ? [options.scope] : ['project', 'user']) {
      let profiles = [undefined];
      if (agent === 'hermes' && scope === 'user') {
        try { profiles = options.profile ? [options.profile] : [undefined, ...hermesProfiles(options)]; }
        catch { /* Explicit Hermes selection reports profile-resolution errors. */ }
      }
      for (const profile of profiles) {
        let target;
        try { target = getTarget({ ...options, agent, scope, profile }); }
        catch (error) {
          if (scope === 'user') issues.push({ target: { agent, scope, skillDir: AGENTS[agent] }, error });
          continue;
        }
        if (!fs.existsSync(target.skillDir)) continue;
        const directory = options.platform === 'win32' ? target.skillDir.toLowerCase() : target.skillDir;
        const key = `${agent}:${scope}:${directory}`;
        if (seen.has(key)) continue;
        seen.add(key);
        try {
          const state = inspect(target);
          if (state.hasTarget) installations.push({ target, state, profile });
          else if (!state.receipt && state.hashes['SKILL.md'] && (!options.agents?.length || options.agents.includes(agent))) external.add(target.skillDir);
        } catch (error) {
          if (!failedPaths.has(directory)) { issues.push({ target, error }); failedPaths.add(directory); }
        }
      }
    }
  }
  // Pi and OMP can share PI_CODING_AGENT_DIR. Report only the receipt's actual owner.
  const conflicts = issues.filter(({ target, error }) =>
    !(/ownership differs/.test(error.message) && installations.some(item => item.target.skillDir === target.skillDir)));
  return { installations, issues: conflicts, external: [...external] };
}

export function harnessChoices(context = {}, found = { installations: [] }) {
  context = contextFor(context);
  const detected = detectHarnesses({ ...context, cwd: projectRootFor(context.cwd, context.home) });
  const choices = Object.entries(AGENTS).map(([value, label]) => {
    const copies = found.installations.filter(entry => entry.target.agent === value);
    const first = copies[0];
    const status = copies.length > 1 ? copies.length + ' installations' : first ?
      [first.native ? 'Native' : 'Standalone', first.target.scope === 'user' ? 'Personal' : 'Project',
        first.target.disabled && 'Disabled'].filter(Boolean).join(' / ') : '';
    const group = value === 'manual' ? 'Custom destination' :
      detected[value]?.status === 'detected' ? 'Detected' : 'Other agents';
    return { value, group, label: value === 'manual' ? 'Custom folder' : label, status };
  });
  const rank = choice => choice.value === 'manual' ? 2 : detected[choice.value]?.status === 'detected' ? 0 : 1;
  return choices.sort((left, right) => rank(left) - rank(right) || left.label.localeCompare(right.label, 'en'));
}

export async function customizeMethods(ui, choices, overrides) {
  const editable = choices.filter(row => row.customizable);
  const names = { native: 'Native', standalone: 'Standalone' };
  const draft = new Map(overrides);
  while (editable.length) {
    const agent = editable.length === 1 ? editable[0].agent : await ui.choose('Customize installation', [
      ...editable.map(row => ({ value: row.agent, label: AGENTS[row.agent],
        status: names[draft.get(row.agent)] || 'Automatic / ' + names[row.method] })),
      { value: 'reset', label: 'Reset to automatic' },
      { value: 'done', label: 'Done' },
    ], { back: true });
    if (agent === BACK) return;
    if (agent === 'reset') { draft.clear(); continue; }
    if (agent === 'done') break;
    const method = await ui.choose('Installation method for ' + AGENTS[agent], [
      { value: 'auto', label: 'Automatic (Recommended)', hint: 'Choose for this agent and scope' },
      { value: 'native', label: 'Native', hint: 'Managed by the agent' },
      { value: 'standalone', label: 'Standalone', hint: 'Managed by PolishUp CLI' },
    ], { back: true, initialValue: draft.get(agent) || 'auto' });
    if (method === 'auto') draft.delete(agent);
    else if (method !== BACK) draft.set(agent, method);
    if (editable.length === 1) break;
  }
  overrides.clear();
  for (const [agent, method] of draft) overrides.set(agent, method);
}

export async function selectSetup({ action = 'install', explicitAction = false, agents = [], values = {}, ui, context = {}, resume, bundledVersion, inventory }) {
  context = contextFor(context);
  const found = inventory ?? ((!agents.length || ui.interactive) ? findInstallations({ ...context, scope: values.scope, profile: values.profile }) : { installations: [], issues: [] });
  const state = { action, agents: [...agents], scope: values.scope, profile: values.profile, destination: values.destination, ...resume };
  const existingMode = () => state.action !== 'install' && !agents.length && found.installations.length > 0;
  const selectExisting = entry => {
    const first = Array.isArray(entry) ? entry[0] : entry;
    state.selected = Array.isArray(entry) ? entry : [entry];
    state.agents = [first.target.agent]; state.scope = first.target.scope; state.profile = first.profile;
  };
  const selection = () => ({ action: state.action, agents: state.agents, scope: state.scope,
    profile: state.scope === 'user' && state.agents.includes('hermes') ? state.profile : undefined,
    destination: state.agents.includes('manual') ? state.destination : undefined, issues: found.issues });
  if (!ui.interactive) {
    if (existingMode() && found.installations.length === 1 && !found.issues.length) selectExisting(found.installations[0]);
    if (!state.agents.length || !state.scope) throw new Error('Supply --agent and --scope outside an interactive terminal.');
    if (state.agents.includes('manual') && !state.destination) throw new Error('--agent manual requires --destination <path> when input is disabled.');
    return selection();
  }
  const rootMenu = !explicitAction && !agents.length && !values.destination && !values.profile;
  const empty = !found.installations.length;
  const incomplete = found.issues?.length || found.warnings?.length;
  const status = incomplete ? 'Some checks failed' : empty ? 'No installations found' :
    found.installations.length + ' installed';
  const profileStep = () => state.agents.includes('hermes') && state.scope === 'user' && !values.profile && !existingMode();
  const profilesAvailable = () => {
    if (!profileStep()) return false;
    try { return hermesProfiles(context).length > 0; }
    catch { return true; }
  };
  const older = entry => olderStandalone(entry, bundledVersion);
  const updateLabel = found.installations.some(older) ? `Update (version ${bundledVersion} available)` : 'Update';
  const steps = [
    { enabled: () => rootMenu, run: opts => ui.choose('What would you like to do?', [
      { value: 'install', label: 'Install' }, { value: 'update', label: updateLabel, disabled: empty },
      { value: 'details', label: 'Status', status },
      { value: 'uninstall', label: 'Uninstall', disabled: empty }, { value: 'exit', label: 'Exit' },
    ], { ...opts, initialValue: state.action }), save: value => {
      if (state.action !== value) {
        state.agents = [];
        state.scope = values.scope;
        state.selected = undefined;
        state.profile = undefined;
      }
      state.action = value;
    } },
    { enabled: existingMode, run: opts => {
      const choices = found.installations.map(entry => ({
        value: entry, hint: entry.target.skillDir,
        label: `${AGENTS[entry.target.agent]} (${entry.target.scope}${entry.target.profile ? `, ${entry.target.profile}` : ''}) ` +
          (entry.native ? `Native ${entry.target.version || ''}${entry.target.disabled ? ' (disabled)' : ''}` : entry.state.receipt.version) +
          (state.action === 'update' && older(entry) ? ` -> ${bundledVersion}` : ''),
      }));
      return choices.length > 1 ? ui.multi('Select installations to ' + state.action, choices, { ...opts, initialValues: state.selected || [] })
        : ui.choose('Choose an existing installation', choices, opts);
    }, save: selectExisting },
    { enabled: () => !agents.length && !existingMode(), run: opts => ui.multi('Select agents', harnessChoices(context, found),
      { ...opts, initialValues: state.agents }), save: value => { state.agents = value; } },
    { enabled: () => !values.scope && !existingMode(), run: opts => ui.choose('Where should PolishUp be available?', [
      { value: 'user', label: 'Personal', hint: 'Across your projects' },
      { value: 'project', label: 'This project', hint: projectRootFor(context.cwd, context.home) },
    ], { ...opts, initialValue: state.scope }), save: value => { state.scope = value; } },
    { enabled: () => state.agents.includes('manual') && !values.destination,
      run: opts => ui.text('Custom skill folder path (must end in polishup)', { ...opts, initialValue: state.destination, validate(value) {
        try { getManualTarget({ ...context, destination: value, scope: state.scope }); }
        catch (error) { return error.message; }
      } }), save: value => { state.destination = value; } },
    { enabled: profilesAvailable, run: opts => {
      const configured = getTarget({ ...context, agent: 'hermes', scope: 'user' });
      return ui.choose('Choose a Hermes profile', [{ value: '', label: 'Current location', hint: configured.configRoot },
        ...hermesProfiles(context).map(value => ({ value, label: value }))], { ...opts, initialValue: state.profile || '' });
    }, save: value => { state.profile = value || undefined; } },
  ];
  const available = () => steps.flatMap((step, index) => step.enabled() ? [index] : []);
  let index = resume ? available().at(-1) : available()[0];
  while (index !== undefined && index < steps.length) {
    if (!steps[index].enabled()) { index++; continue; }
    const previous = available().filter(value => value < index).at(-1);
    let value;
    try { value = await steps[index].run({ back: previous !== undefined }); }
    catch (error) {
      if (error.message === 'Cancelled.') throw error;
      if (!['EACCES', 'EPERM', 'ENOENT', 'ENOTDIR', 'ELOOP'].includes(error.code) && !/^HERMES_HOME|^Hermes profile|^Invalid Hermes/.test(error.message)) throw error;
      value = await ui.choose(`Cannot continue: ${error.message}`, [{ value: 'retry', label: 'Retry' }], { back: true });
      if (value === 'retry') continue;
    }
    if (value === BACK) {
      if (previous === undefined) throw new Error('Cancelled.');
      index = previous;
      continue;
    }
    steps[index].save(value);
    if (state.action === 'exit' || state.action === 'details') return { action: state.action, ...found };
    index++;
  }
  return { ...selection(), selected: existingMode() ? state.selected : undefined, canGoBack: available().length > 0 };
}
