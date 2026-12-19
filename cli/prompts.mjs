import { createInterface } from 'node:readline';
import { stripVTControlCharacters, styleText } from 'node:util';
import { PassThrough } from 'node:stream';

const enabled = value => Boolean(value && value !== '0' && value !== 'false');
const cancelled = () => new Error('Cancelled.');
export const BACK = Symbol('back');
const display = value => stripVTControlCharacters(String(value)).replace(/[\p{Cc}\p{Bidi_Control}]/gu, ' ');

export async function createPrompts({ input = process.stdin, output = process.stdout, env = process.env, plain = false,
  noInput = false, windowsConsole = process.platform === 'win32' && input === process.stdin } = {}) {
  const interactive = Boolean(input.isTTY && !noInput && !enabled(env.CI));
  let rich, core;
  const styled = output.isTTY && !plain && !env.NO_COLOR && env.TERM !== 'dumb' && !enabled(env.ACCESSIBLE);
  if (interactive && styled) {
    try { rich = await import('@clack/prompts'); core = await import('@clack/core'); }
    catch (error) {
      if (error.code !== 'ERR_MODULE_NOT_FOUND' || !error.message.includes('@clack/prompts')) throw error;
      output.write('Using text menus. Run npm ci in the checkout to enable keyboard menus.\n');
    }
  }
  // Keep the Windows console in one read mode while Clack opens and closes
  // its own readline interface for each question.
  const consoleInput = rich && windowsConsole ? input : null;
  const previousRaw = consoleInput?.isRaw;
  if (consoleInput) input = new PassThrough();
  let streaming = false;
  let acceptingKeys = false;
  const forward = chunk => {
    if (acceptingKeys) input.write(chunk);
    else if (chunk.includes('\x03')) aborted = true;
  };
  const endConsole = () => { aborted = true; input.end(); };
  let reader, lines, aborted = false, activeBack = false;
  const write = message => output.write(`${message}\n`);
  const paint = (format, text) => styled ? styleText(format, text, { validateStream: false }) : text;
  const bar = () => rich ? paint('gray', rich.S_BAR) + '  ' : '  ';
  const interrupt = () => { aborted = true; reader?.close(); };
  const plainEscape = (_value, key) => {
    if (activeBack && key?.name === 'escape') {
      reader.write(null, { ctrl: true, name: 'u' });
      reader.emit('line', BACK);
    }
  };
  const terminal = Boolean(input.isTTY && output.isTTY && typeof input.setRawMode === 'function');
  const footer = (kind, back) => [
    ...(kind !== 'text' ? [rich ? '↑/↓: Move' : 'Numbers: Select'] : []),
    ...(kind === 'multi' && rich ? ['Space: Select'] : []),
    'Enter: Continue', ...(back ? [terminal || rich ? 'Esc: Back' : kind === 'text' ? ':back: Back' : 'b: Back'] : []), 'Ctrl+C: Cancel',
  ];
  const ask = async (message, back = false) => {
    if (!interactive) throw new Error('Supply --agent and --scope outside an interactive terminal, or when input is disabled.');
    if (aborted) throw cancelled();
    if (!reader) {
      reader = createInterface({ input, output,
        terminal, crlfDelay: Infinity, escapeCodeTimeout: 50 });
      lines = reader[Symbol.asyncIterator]();
      reader.on('SIGINT', interrupt);
      process.on('SIGINT', interrupt);
      input.on('keypress', plainEscape);
    }
    activeBack = back;
    if (reader.terminal) { reader.setPrompt(`${message}: `); reader.prompt(); }
    else output.write(`${message}: `);
    const result = await lines.next();
    activeBack = false;
    if (result.done || aborted) throw cancelled();
    return result.value === BACK ? BACK : result.value.trim();
  };
  const result = async (run, back = false) => {
    let goBack = false;
    const keypress = (_value, key) => { goBack = key?.name === 'escape'; };
    if (back) input.on('keypress', keypress);
    try {
      const value = await run();
      if (rich.isCancel(value)) { if (back && goBack) return BACK; throw cancelled(); }
      return value;
    } finally { input.removeListener('keypress', keypress); }
  };
  const options = choices => choices.map((choice, i) => ({
    ...choice, heading: choice.group !== choices[i - 1]?.group ? choice.group : undefined,
  }));
  const unavailable = 'No verified installations. Choose Install or Status.';
  const richPrompt = async ({ kind, message, choices, back, initialValue, initialValues, validate }) => {
    if (aborted) throw cancelled();
    if (consoleInput && !streaming) {
      consoleInput.setRawMode(true);
      consoleInput.on('data', forward);
      consoleInput.once('end', endConsole);
      consoleInput.once('close', endConsole);
      streaming = true;
    }
    const Prompt = kind === 'text' ? core.TextPrompt : kind === 'multi' ? core.MultiSelectPrompt : core.SelectPrompt;
    const controller = new AbortController();
    const abort = () => controller.abort();
    const endKey = (_value, key) => { if (key?.ctrl && key.name === 'd') queueMicrotask(abort); };
    const prompt = new Prompt({ input, output, signal: controller.signal, ...(choices ? { options: options(choices) } : {}),
      initialValue, initialValues, defaultValue: kind === 'text' ? initialValue : undefined,
      validate: validate || (kind === 'multi' ? value => value?.length ? undefined : 'Select at least one option.'
        : value => choices.find(item => item.value === value)?.disabled ? unavailable : undefined),
      render() {
        const selection = kind === 'multi' && this.state !== 'submit' ? ' (' + (this.value?.length ?? 0) + ' selected)' : '';
        const title = `${rich.symbol(this.state)}  ${display(message)}${selection}\n`;
        if (this.state === 'cancel') return paint('dim', rich.S_BAR);
        if (this.state === 'submit') {
          const summary = kind === 'text' ? this.value || '' : choices.filter(choice => kind === 'multi'
            ? this.value?.includes(choice.value) : choice.value === this.value).map(choice => choice.label).join(', ');
          return `${title}${rich.S_BAR}  ${paint('dim', display(summary))}`;
        }
        const narrow = output.columns < 76;
        const instructions = narrow
          ? [kind === 'multi' ? '↑↓ Move   Space Toggle' : kind === 'text' ? 'Type a path' : '↑↓ Move',
            back ? 'Enter Select   Esc Back' : 'Enter Select', 'Ctrl+C Cancel'].map(line => rich.S_BAR + '  ' + line)
          : rich.formatInstructionFooter(output, footer(kind, back), true);
        const body = kind === 'text' ? [this.userInputWithCursor] : rich.limitOptions({
          options: this.options, cursor: this.cursor, output, columnPadding: 3, rowPadding: instructions.length + 4,
          style: (choice, focused) => {
            const selected = kind === 'multi' && this.value?.includes(choice.value);
            const marker = kind === 'multi' ? (selected ? rich.S_CHECKBOX_SELECTED : rich.S_CHECKBOX_INACTIVE) + ' ' : '';
            const status = choice.disabled ? 'Unavailable' : choice.status;
            const detail = status || (focused && choice.hint);
            const row = marker + display(choice.label);
            const stack = row.length + (detail?.length ?? 0) + 7 > (output.columns ?? 80);
            const secondary = detail ? (stack ? '\n    ' : '  ') + paint('dim', display(detail)) : '';
            const heading = choice.heading ? paint('dim', display(choice.heading)) + '\n' : '';
            return heading + (focused ? paint(['cyanBright', 'bold'], `❯ ${row}`) : `  ${selected ? paint('green', row) : choice.disabled ? paint('dim', row) : row}`) + secondary;
          },
        });
        const error = this.state === 'error' ? String(this.error).split('\n').map(line => `${rich.S_BAR}  ${paint('yellow', line)}`) : [];
        return [title.trimEnd(), ...body.map(line => `${rich.S_BAR}  ${line}`), ...error, ...instructions].join('\n');
      },
    });
    input.once('end', abort);
    input.once('close', abort);
    input.on('keypress', endKey);
    try {
      if (input.readableEnded || input.destroyed) abort();
      acceptingKeys = true;
      return await prompt.prompt();
    } finally {
      acceptingKeys = false;
      input.removeListener('end', abort);
      input.removeListener('close', abort);
      input.removeListener('keypress', endKey);
    }
  };
  const choose = async (message, choices, { multiple = false, back = false, initialValue, initialValues = [] } = {}) => {
    if (!choices.length) throw new Error('No available choices. Supply an explicit target instead.');
    if (!interactive) throw new Error('Supply --agent and --scope outside an interactive terminal.');
    if (rich) {
      return result(() => richPrompt({ kind: multiple ? 'multi' : 'select', message, choices, back, initialValue, initialValues }), back);
    }
    write(display(message));
    options(choices).forEach((item, i) => {
      if (item.heading) write(display(item.heading));
      const detail = item.disabled ? 'Unavailable' : item.status || item.hint;
      write(`  ${i + 1}. ${display(item.label)}${detail ? ` (${display(detail)})` : ''}${(multiple ? initialValues.includes(item.value) : item.value === initialValue) ? ' [selected]' : ''}`);
    });
    if (multiple ? initialValues.length : initialValue !== undefined) write('Enter keeps the previous selection.');
    write(footer(multiple ? 'multi' : 'select', back).join(' | '));
    while (true) {
      const answer = await ask(multiple ? 'Choose numbers separated by commas' : 'Choose a number', back);
      if (answer === BACK) return BACK;
      if (back && /^(b|:back)$/i.test(answer)) return BACK;
      if (/^(q|:cancel)$/i.test(answer)) throw cancelled();
      if (!answer && (multiple ? initialValues.length : initialValue !== undefined)) return multiple ? [...initialValues] : initialValue;
      const parts = answer.split(',').map(part => part.trim());
      const indexes = parts.map(part => Number(part) - 1);
      if (parts.every(part => /^[1-9]\d*$/.test(part)) && (multiple || parts.length === 1) &&
          new Set(indexes).size === indexes.length && indexes.every(index => index < choices.length)) {
        if (indexes.some(index => choices[index].disabled)) { write(unavailable); continue; }
        const values = indexes.map(index => choices[index].value);
        return multiple ? values : values[0];
      }
      write(`Enter ${multiple ? 'valid, distinct numbers' : 'a valid number'} from 1 to ${choices.length}, or press Ctrl+C to cancel.`);
    }
  };
  return {
    interactive,
    intro(title, version, description, url) {
      if (!interactive) return;
      const lines = [title + ' ' + version, description, url];
      const width = Math.max(...lines.map(line => line.length));
      const rendered = [paint(['bold', 'cyanBright'], title) + ' ' + version, description, paint('underline', url)];
      if (rich && (output.columns ?? 80) > width + 4) {
        write(paint('cyan', '╭' + '─'.repeat(width + 2) + '╮'));
        for (const [index, line] of rendered.entries()) {
          write(paint('cyan', '│') + ' ' + line + ' '.repeat(width - lines[index].length + 1) + paint('cyan', '│'));
        }
        write(paint('cyan', '╰' + '─'.repeat(width + 2) + '╯'));
      } else {
        for (const line of rendered) write(line);
      }
      write('');
    },
    section(title, subtitle = '') {
      write('\n' + (rich ? paint('cyan', '╭─ ') : '') + paint('bold', title) +
        (subtitle ? '  ' + paint('cyanBright', subtitle) : ''));
    },
    field(label, value, color) {
      label = display(label);
      value = display(value);
      const columns = output.columns ?? 80;
      const short = columns < 60;
      const prefix = label ? (short ? label : label.padEnd(16)) + '  ' : '';
      const wrap = prefix && prefix.length + value.length + 3 > columns;
      write(bar() + paint('dim', wrap ? label : prefix) + (wrap ? '\n' + bar() + '  ' : '') + (color ? paint(color, value) : value));
    },
    gap() { write(''); },
    choose,
    multi(message, choices, options = {}) { return choose(message, choices, { ...options, multiple: true }); },
    async text(message, { validate = value => value ? undefined : 'Enter a value.', back = false, initialValue } = {}) {
      const check = value => value === ':cancel' || (back && value === ':back') ? undefined : validate(value);
      if (rich) {
        const value = await result(() => richPrompt({ kind: 'text', message, initialValue, validate: check, back }), back);
        if (value === BACK || (back && value === ':back')) return BACK;
        if (value === ':cancel') throw cancelled();
        return value;
      }
      write(message);
      write(footer('text', back).join(' | '));
      while (true) {
        const value = await ask(`Path${initialValue ? ` [${initialValue}]` : ''}`, back);
        if (value === BACK) return BACK;
        const answer = value || initialValue || '';
        if (back && answer === ':back') return BACK;
        if (answer === ':cancel') throw cancelled();
        const error = validate(answer);
        if (!error) return answer;
        write(error);
      }
    },
    close() {
      if (streaming) {
        consoleInput.off('data', forward);
        consoleInput.off('end', endConsole);
        consoleInput.off('close', endConsole);
        consoleInput.pause();
        consoleInput.setRawMode(Boolean(previousRaw));
        consoleInput.unref?.();
        input.destroy();
        streaming = false;
      }
      reader?.close();
      input.pause();
      input.unref?.();
      input.removeListener('keypress', plainEscape);
      process.removeListener('SIGINT', interrupt);
    },
  };
}
