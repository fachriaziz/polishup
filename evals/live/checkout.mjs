import { lstatSync, readFileSync, writeFileSync } from 'node:fs';

// The probe owns one new disposable page. Never edit the input fixture.
export function createProject() {
  const fixture = readFileSync('checkout.html', 'utf8').replaceAll('\r\n', '\n');
  const action = fixture.match(/<div class="actions">.*<\/div>/)?.[0];
  if (!action || fixture.split('</style>').length !== 2 || !fixture.includes('</main>')) {
    throw Error('Expected the synthetic checkout fixture');
  }
  const source = fixture.replace('</main>', `  <section id="comparison">
    <p>Comparison</p>
    ${action}
  </section>
</main>`);
  writeFileSync('project.html', source, { flag: 'wx', mode: 0o600 });
  return source;
}

export function readProject() {
  const file = lstatSync('project.html');
  if (!file.isFile() || file.nlink !== 1 || file.size > 65536) throw Error('Unexpected project file');
  return readFileSync('project.html', 'utf8');
}

// A deliberately narrow diff contract for this fixture, not a general CSS editor.
export function rule({ region, gap }) {
  return `  #${region} > p:first-child { margin-bottom: ${gap}px }`;
}

export async function measure(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    const round = n => Number(n.toFixed(3));
    const result = {};
    for (const region of ['payment', 'comparison']) {
      const sections = document.querySelectorAll('#' + region);
      const buttons = sections[0]?.querySelectorAll('.actions button');
      if (sections.length !== 1 || buttons.length !== 1) throw Error('Ambiguous action');
      const label = sections[0].querySelector('p:first-child').getBoundingClientRect();
      const button = buttons[0].getBoundingClientRect();
      if (!label.height || !button.width || !button.height) throw Error('Missing box');
      // A preceding section may move the neighbor vertically without changing its own layout.
      result[region] = {
        gap: round(button.top - label.bottom),
        left: round(button.left), width: round(button.width), height: round(button.height),
      };
    }
    return result;
  });
}
