// Serialized by Playwright into the synthetic checkout only.
export function mount() {
  const host = document.createElement('aside');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `
    <style>
      :host { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
        font: 14px/1.4 system-ui; color: #eff8ff; width: min(94vw, 500px) }
      div { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; background: #15222c;
        padding: 12px 16px; border-radius: 18px; box-shadow: 0 6px 22px #10253824 }
      [hidden] { display: none }
      #draft { margin-bottom: 10px; background: #fff; color: #142838 }
      button { border: 0; padding: 8px 12px; border-radius: 10px; background: #a0eccd;
        font: inherit; color: #132e29; cursor: pointer }
      button:disabled { opacity: .55; cursor: default }
      #draft button:first-of-type { margin-left: auto; background: #edf2f6 }
      #draft label { display: flex; align-items: center; gap: 8px }
      span { margin-left: auto }
      input { width: 100px }
    </style>
    <div id="draft" hidden>
      <label>Gap <input type="range" min="0" max="48" value="18"></label>
      <output>18px</output>
      <button>Discard</button>
      <button>Send draft</button>
    </div>
    <div><strong>PolishUp Live</strong><button>Select</button>
      <button disabled>Undo</button><button disabled>Redo</button>
      <span role="status">Agent paused</span></div>`;
  const [discard, send, select, undo, redo] = root.querySelectorAll('button');
  const box = root.querySelector('#draft');
  const input = root.querySelector('input');
  const value = root.querySelector('output');
  const style = document.createElement('style');
  style.dataset.livePreview = '';
  document.head.append(style);
  let picking = false;
  let target;
  let queued = false;
  let history = [];
  let index = 0;

  function invalidate() {
    if (queued) void window.submitDraft(null);
    queued = false;
  }

  function reset() {
    style.textContent = '';
    target = undefined;
    box.hidden = true;
    picking = false;
    undo.disabled = redo.disabled = true;
    select.disabled = false;
    select.textContent = 'Select';
    invalidate();
  }

  function preview() {
    value.value = input.value + 'px';
    style.textContent = input.valueAsNumber === history[0] ? '' :
      '#' + target.closest('section').id + ' > p:first-child { margin-bottom: ' + input.value + 'px }';
    invalidate();
    send.disabled = input.valueAsNumber === history[0];
    undo.disabled = index === 0;
    redo.disabled = index === history.length - 1;
    select.textContent = target.closest('section').id === 'payment' ? 'Payment' : 'Comparison';
  }

  select.onclick = () => {
    reset();
    picking = true;
    select.textContent = 'Pick a button';
  };
  document.addEventListener('click', event => {
    if (!picking || event.composedPath().includes(host)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const button = event.target.closest('button');
    if (!button) return;
    if (!button.matches('#payment .actions button, #comparison .actions button')) return;
    target = button;
    select.disabled = true;
    picking = false;
    box.hidden = false;
    input.value = parseFloat(getComputedStyle(target.closest('section').querySelector('p')).marginBottom);
    history = [input.valueAsNumber];
    index = 0;
    preview();
  }, true);
  input.oninput = preview;
  // Paint every input. A completed drag produces one history entry.
  input.onchange = () => {
    if (input.valueAsNumber === history[index]) return;
    history.splice(index + 1, history.length, input.valueAsNumber);
    index++;
    preview();
  };
  undo.onclick = () => { input.value = history[--index]; preview(); };
  redo.onclick = () => { input.value = history[++index]; preview(); };
  discard.onclick = reset;
  send.onclick = async () => {
    if (!target?.isConnected) return reset();
    queued = true;
    send.disabled = true;
    const accepted = await window.submitDraft(target.closest('section').id, input.valueAsNumber);
    if (queued) select.textContent = accepted ? 'Queued' : 'Reselect';
  };

  // Keep this handle in the driver. Page messages can only propose a draft.
  return ({ region, gap }) => {
    if (!queued || !target?.isConnected || target !== document.querySelector('#' + region + ' .actions button') ||
        input.valueAsNumber !== gap || gap === history[0]) return false;
    for (const control of root.querySelectorAll('input,button')) control.disabled = true;
    root.querySelector('span').textContent = 'Awaiting edit';
    return true;
  };
}
