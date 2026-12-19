import fs from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const stable = /^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/;

function compare(left, right) {
  const parts = right.split('.');
  for (const [index, value] of left.split('.').entries()) {
    const difference = Number(value) - Number(parts[index]);
    if (difference) return difference;
  }
  return 0;
}

export function decide(registry, version, channel) {
  if (!stable.test(version) || !['latest', 'backfill'].includes(channel)) throw new Error('Invalid release');
  const latest = registry?.['dist-tags']?.latest;
  if (registry?.name !== 'polishup-cli' || !stable.test(latest) || !registry.versions?.[latest]) {
    throw new Error('Unexpected registry metadata');
  }
  const highest = Object.keys(registry.versions).filter(key => stable.test(key)).sort(compare).at(-1);
  if (Object.hasOwn(registry.versions, version)) {
    if (channel === 'backfill' && registry['dist-tags'].backfill !== version) {
      throw new Error('Published version has an unexpected backfill tag. Inspect the registry.');
    }
    if (channel === 'latest' && highest === version && latest !== version) {
      throw new Error('Published version has an unexpected latest tag. Inspect the registry.');
    }
    return 'skip';
  }
  const historical = compare(version, highest) < 0;
  if (historical !== (channel === 'backfill')) throw new Error('Release channel does not match version order');
  return 'publish';
}

export async function readRegistry(request = fetch) {
  const response = await request('https://registry.npmjs.org/polishup-cli', {
    signal: AbortSignal.timeout(15000), redirect: 'error', cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Registry returned HTTP ${response.status}`);
  return response.json();
}

export async function verify(version, channel, read = readRegistry, wait = delay) {
  // npm can accept a publication minutes before the tag becomes visible.
  let remaining = 10 * 60_000;
  let interval = 3_000;
  while (true) {
    const registry = await read();
    if (registry.name === 'polishup-cli' && registry.versions?.[version] && registry['dist-tags']?.[channel] === version) return;
    if (!remaining) break;
    const pause = Math.min(interval, remaining);
    await wait(pause);
    remaining -= pause;
    interval = Math.min(interval * 2, 30_000);
  }
  throw new Error(`Registry tag ${channel} did not resolve to ${version}. Check npm before retrying the workflow.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { RELEASE_TAG, CHANNEL, GITHUB_OUTPUT, RELEASE_VERSION } = process.env;
  if (process.argv[2] === 'verify') {
    if (!stable.test(RELEASE_VERSION) || !['latest', 'backfill'].includes(CHANNEL)) throw new Error('Invalid release');
    await verify(RELEASE_VERSION, CHANNEL);
  } else {
    const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    if (pkg.name !== 'polishup-cli' || RELEASE_TAG !== 'v' + pkg.version ||
        pkg.publishConfig?.registry !== 'https://registry.npmjs.org/' || pkg.publishConfig.tag !== undefined) {
      throw new Error('Unexpected package, tag or registry');
    }
    fs.appendFileSync(GITHUB_OUTPUT, 'decision=' + decide(await readRegistry(), pkg.version, CHANNEL) + '\nversion=' + pkg.version + '\n');
  }
}
