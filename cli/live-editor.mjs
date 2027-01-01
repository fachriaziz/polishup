// Measurements and draft styles belong to the app. Controls belong to the managed window.
export function mount({ css, font, mark, current, preferences, origin, connected, verifier, framed, expiresAt }) {
  if (location.origin !== origin || (framed ? window.frameElement !== top.document.getElementById('polishup-preview') : window !== top)) return;
  const workspace = top;
  const surface = workspace.document;
  const canvas = framed ? window.frameElement : null;
  const life = new AbortController();
  const host = surface.createElement('div');
  const screenRect = r => {
    if (!canvas) return r;
    const view = canvas.getBoundingClientRect();
    return new DOMRect(view.x+r.left*view.width/innerWidth,view.y+r.top*view.height/innerHeight,
      r.width*view.width/innerWidth,r.height*view.height/innerHeight);
  };
  const appPoint = event => {
    if (!canvas) return {x:event.clientX,y:event.clientY};
    const view = canvas.getBoundingClientRect();
    return {x:(event.clientX-view.x)*innerWidth/view.width,y:(event.clientY-view.y)*innerHeight/view.height};
  };
  window.__polishUpMounted = true;
  host.dataset.polishupLive = '';
  const ui = host.attachShadow({ mode: 'open' });
  const theme = new workspace.CSSStyleSheet();
  theme.replaceSync(css);
  ui.adoptedStyleSheets = [theme];
  const face = new workspace.FontFace('PolishUp Jakarta', Uint8Array.from(atob(font), c => c.charCodeAt(0)), { weight: '200 800' });
  surface.fonts.add(face);
  void face.load().catch(() => surface.fonts.delete(face));
  const make = (parent, tag, props = {}) => {
    const node = Object.assign(surface.createElement(tag), props);
    parent.append(node);
    return node;
  };
  const group = (parent, id, className = '') => make(parent, 'div', { id, className });
  const button = (parent, textContent, onclick, className = '') =>
    make(parent, 'button', { type: 'button', textContent, onclick, className });
  const icons = {
    system:'M6 4h12q3 0 3 3v8q0 2-3 2H6q-3 0-3-2V7q0-3 3-3ZM12 17v3m-4 0h8',
    light:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
    dark:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
    start:'M4 5h16M4 10h10M4 15h16M4 20h10',
    center:'M4 5h16M7 10h10M4 15h16M7 20h10',
    end:'M4 5h16M10 10h10M4 15h16M10 20h10',
    row:'M3 12h18m-6-6 6 6-6 6',
    column:'M12 3v18m-6-6 6 6 6-6',
    'row-reverse':'M21 12H3m6-6-6 6 6 6',
    'column-reverse':'M12 21V3m-6 6 6-6 6 6',
    'flex-start':'M4 3v18M8 8h12M8 16h7',
    'flex-end':'M20 3v18M4 8h12M9 16h7',
    stretch:'M3 4v16M21 4v16M6 12h12m-3-3 3 3-3 3M9 9l-3 3 3 3',
    baseline:'M3 18h18M6 14V5h4v9m4 0V9h4v5',
    chevron: 'M6 9l6 6 6-6',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9.55 9.3a2.55 2.55 0 1 1 4.16 2.23Q12 12.58 12 13.6M12 16.6h.01',
    select: 'M4 6q-.8-3 2-2l13 5q2.5 1.1 0 2.2l-5.2 2q-.6.2-.8.9l-2 5q-1 2.5-2.2 0Z',
    auto: 'M13.5 3 4.7 13q-.8 1 .6 1H11l-.7 6.3q-.1 1.3.9.3l8.1-9.8q.9-1.1-.6-1.1H13l1.4-6.2q.3-1.6-.9-.5Z',
    element: 'M4 10V7q0-3 3-3h3m4 0h3q3 0 3 3v3m0 4v3q0 3-3 3h-3m-4 0H7q-3 0-3-3v-3M9 10q0-1 1-1h4q1 0 1 1v4q0 1-1 1h-4q-1 0-1-1Z',
    tablet: 'M5 6q0-3 3-3h8q3 0 3 3v12q0 3-3 3H8q-3 0-3-3ZM11 18h2',
    mobile: 'M6 5q0-3 3-3h6q3 0 3 3v14q0 3-3 3H9q-3 0-3-3ZM11 19h2M10 5h4',
    area: 'M3 8V7q0-4 4-4h1m8 0h1q4 0 4 4v1m0 8v1q0 4-4 4h-1M8 21H7q-4 0-4-4v-1M3 12h.1M12 3h.1M21 12h.1M12 21h.1',
    notes: 'M3 11a9 8.5 0 1 1 6 8l-4 1q-1 .3-.8-1l.7-3A8 8 0 0 1 3 11ZM8 11h.1m3.9 0h.1m3.9 0h.1',
    locate: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 2v4m0 12v4M2 12h4m12 0h4M12 12h.01',
    commentPlus: 'M3 9q0-5 5-5h8q5 0 5 5v5q0 5-5 5h-6l-5 2q-2 1-2-1ZM12 8v7m-3.5-3.5h7',
    more: 'M5 12h.1M12 12h.1M19 12h.1', exit: 'M6 6l12 12M6 18 18 6',
    collapse: 'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM15 4v16M8 9l3 3-3 3',
    move: 'M3 12h18m-4-4 4 4-4 4M7 8l-4 4 4 4',
    undo: 'M9 4 4 9l5 5M4 9h10a5.5 5.5 0 0 1 0 11h-3',
    redo: 'M15 4l5 5-5 5m5-5H10a5.5 5.5 0 0 0 0 11h3',
    settings: 'M3 8h4m4 0h10M3 16h10m4 0h4M7 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 8a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    details: 'M4 8q0-4 4-4h8q4 0 4 4v8q0 4-4 4H8q-4 0-4-4ZM14 4v16',
    Layout: 'M4 8q0-4 4-4h8q4 0 4 4v8q0 4-4 4H8q-4 0-4-4ZM4 10h16M10 10v10',
    Style: 'M12 3C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-11ZM9 14q0 3 3 3',
    Text: 'M4 8V6q0-1 1-1h14q1 0 1 1v2m-8-3v14m-3 0h6',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
    pause:'M8 5v14M16 5v14',
    Agent: 'M8 5h8q5 0 5 5v5q0 5-5 5H8q-5 0-5-5v-5q0-5 5-5ZM12 2v3M8.5 10v2m7-2v2M9 16q3 1.5 6 0',
    send: 'M3 10 19 3q2-.8 1.3 1.4l-6.6 16q-.6 1.5-1.4 0L10 14l-7-2.5q-1.8-.7 0-1.5ZM10 14l5-5',
    Review: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    Refine: 'M4 20l1-5L16 4q2-2 4 0t0 4L9 19ZM14 6l4 4',
    Explore: 'M4 10h6V4H6q-2 0-2 2Zm10 0h6V6q0-2-2-2h-4ZM4 14v4q0 2 2 2h4v-6Zm10 0h6v4q0 2-2 2h-4Z',
    Parent: 'M18 19h-5q-5 0-5-5V4m-5 5 5-5 5 5',
    Section: 'M4 7V6q0-2 2-2h12q2 0 2 2v1M4 12h16M4 17v1q0 2 2 2h12q2 0 2-2v-1',
    plus: 'M5 12h14M12 5v14',
    copy: 'M8 11q0-3 3-3h7q3 0 3 3v7q0 3-3 3h-7q-3 0-3-3ZM4 15q-1-1-1-3V6q0-3 3-3h6q2 0 3 1',
    compare: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18v18',
    apply: 'M4 12l5 5L20 6',
    trash: 'M4 6h16M9 6V4q0-1 1-1h4q1 0 1 1v2M6 6l1 12q0 3 3 3h4q3 0 3-3l1-12M10 10v7m4-7v7',
    window: 'M3 7q0-3 3-3h12q3 0 3 3v8q0 3-3 3H6q-3 0-3-3ZM9 21h6m-3-3v3M3 9h18',
  };
  const hints = {
    'Move panel': 'Switch inspector sides', 'Open PolishUp': 'Expand toolbar or drag to move',
    Select: 'Select an element to edit', Inspector: 'Show or hide the inspector',
    Minimize: 'Collapse PolishUp or drag to move', More: 'Viewport, audit and settings',
    Discard: 'Remove the draft and keep your comments', Original: 'Compare with the original',
    Preview: 'Return to your changes',
  };
  function glyph(key) {
    const svg = surface.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', key === 'brand' ? '0 0 64 64' : '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (key === 'brand') {
      for (const [, fill, d] of mark.matchAll(/<path fill="(#[0-9a-f]+)" d="([^"]+)"/gi)) {
        const path = surface.createElementNS(svg.namespaceURI, 'path');
        path.setAttribute('fill', fill);
        path.setAttribute('d', d);
        svg.append(path);
      }
    } else {
      const path = surface.createElementNS(svg.namespaceURI, 'path');
      path.setAttribute('d', icons[key]);
      svg.append(path);
    }
    return svg;
  }
  function icon(el, key, label, only = false) {
    el.replaceChildren(glyph(key));
    if (!only) make(el, 'span', { textContent: label });
    if (only || el.closest('#bar,#preview')) {
      el.dataset.tip = hints[label] || label;
    } else delete el.dataset.tip;
    el.setAttribute('aria-label', label);
    return el;
  }
  const hide = node => { node.hidden = true; return node; };
  const action = (container, name, fn, key = name, style = '') => icon(button(container, '', fn, style), key, name);
  const shield = hide(group(ui, 'shield'));
  shield.tabIndex = -1;
  shield.setAttribute('role','group');
  shield.setAttribute('aria-label','Use arrows, Enter to select, Escape to cancel.');
  const box = hide(group(ui, 'box'));
  const caption = hide(group(ui, 'caption'));
  const panel = hide(group(ui, 'panel', 'surface'));
  panel.setAttribute('role','region');
  panel.setAttribute('aria-label','Inspector');
  const header = group(panel,'inspector-header');
  const title = group(header, 'title', 'row');
  const heading = make(title, 'h2');
  icon(button(title, '', () => { dockPanel(!panel.classList.contains('left')); reveal(panel); }), 'move', 'Move panel', true);
  icon(button(title, '', () => { panel.hidden = true; inspect.focus(); }), 'collapse', 'Collapse inspector', true);
  const context = make(panel,'details',{id:'context'});
  const detailHead = make(context,'summary');
  make(detailHead,'span',{textContent:'Details'});
  const meta = group(detailHead,'meta');
  const trail = group(context,'trail');
  const measureInfo = make(context,'small');
  const nav = group(panel,'nav','row');
  const parent = action(nav,'Parent',() => navigateTo(active.key.parentElement));
  const section = action(nav,'Section',() => navigateTo(landmark()));
  const detailActions = group(panel,'detail-actions','row');
  const selectInside = action(detailActions,'Select element',()=>start('element'),'element');
  const pinCurrent = action(detailActions,'Save selection',pinSelection,'notes');
  nav.append(pinCurrent);
  context.before(nav);
  let browsing = false;
  const selectionActions = group(panel, 'selection-actions', 'row');
  const addArea = action(selectionActions, 'Add more', () => start(preferredMode, true), 'plus');
  const targetsToggle = button(selectionActions, 'Targets', () => {
    regions.hidden = !regions.hidden;
    targetsToggle.setAttribute('aria-expanded',String(!regions.hidden));
  });
  targetsToggle.setAttribute('aria-controls','regions');
  const asArea = button(selectionActions, 'Use as area', () => selectArea(lastBox, []));
  const clearSelection = button(selectionActions, 'Clear', () => {
    if (brief.value.trim() || variants.childElementCount) {
      confirmAction('Clear selection?', 'This clears the instructions and agent results. Saved comments stay on the page.', 'Clear selection',()=>clear());
    } else clear();
  }, 'clear-selection destructive');
  clearSelection.setAttribute('aria-label','Clear selection');
  const lockWarning = hide(button(panel,'Clear single-element locks',()=>{
    for (const lock of [typeLock,wordingLock,colorLock,spacingLock]) lock.checked = false;
    sync();
  }));
  const regions = group(panel, 'regions');
  const spacing = hide(group(panel, 'spacing-source'));
  const highlights = group(ui, 'highlights');
  const findingBox = hide(group(ui,'finding-box'));
  const findingLabel = button(findingBox,'',()=>{
    const current = highlightedFinding;
    if (!current?.card.isConnected || outdated(current.item)) return;
    current.card.scrollIntoView({block:'nearest',behavior:'instant'});
    current.card.querySelector('button').focus({preventScroll:true});
  });
  let highlightedFinding;
  const pins = group(ui, 'pins');
  const tabs = group(header, 'tabs', 'row');
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','Inspector views');
  const choices = ['Edit', 'Comments', 'Agent'].map(name =>
    action(tabs, name, () => switchPane(name), name === 'Comments' ? 'notes' : name === 'Edit' ? 'Refine' : name));
  let editPane = 'Layout', currentPane;
  const paneScroll = new Map();
  const editTools = group(panel, 'edit-tools', 'row');
  const editors = ['Layout', 'Text', 'Style'].map(name => action(editTools, name, () => switchPane(name)));

  const tab = Object.fromEntries(choices.map(el => [el.textContent, el]));
  const controls = group(panel, 'controls');
  const layout = group(controls, 'layout');
  const paint = group(controls, 'paint');
  const typography = group(controls, 'type');
  const hint = group(panel, 'hint');
  const agent = hide(group(panel, 'agent'));
  const brief = make(agent, 'textarea', { placeholder: 'Add context (optional)', maxLength: 480, rows: 2 });
  brief.setAttribute('aria-label', 'Design brief');
  const include = make(agent,'details',{id:'include-notes'});
  const noteSummary = make(include,'summary');
  make(include,'small',{textContent:'Only checked comments go to the agent. Deselecting a target clears its shared comments.'});
  const noteOptions = group(include,'note-options');
  const shared = new Set();
  function refreshNotes(included = () => true) {
    noteOptions.replaceChildren();
    const parts = partsNow();
    for (const item of items) {
      const number = parts.indexOf(item.mark.key)+1;
      if (!number || !item.mark.saved || outdated(item.mark)) continue;
      const row = make(noteOptions,'label');
      const check = make(row,'input',{type:'checkbox',checked:shared.has(item)});
      check.disabled = !included(number-1);
      if (check.disabled) {
        shared.delete(item);
        check.checked = false;
      }
      const content = make(row,'span');
      make(content,'small',{textContent:item.mark.name+' / Target '+number});
      make(content,'span',{textContent:item.text});
      check.onchange = () => {
        if (check.checked && shared.size >= 5) {
          check.checked = false;
          return say('Include up to five comments.');
        }
        if (check.checked) shared.add(item);
        else shared.delete(item);
        updateCount();
      };
    }
    include.hidden = !noteOptions.childElementCount;
    updateCount();
  }
  function updateCount() {
    noteSummary.textContent = shared.size ? 'Include comments (' + shared.size + ')' : 'Include comments';
  }
  let reference;
  const addReference = action(agent,'Add style reference',pickReference,'copy');
  const referencePreview = hide(group(agent,'reference-preview'));
  function setReference(styles) {
    reference = styles;
    referencePreview.replaceChildren();
    referencePreview.hidden = !styles;
    if (critiqueDetails.open) showFeedbackDetails();
    if (!styles) return;
    for (const [key,value] of Object.entries(styles)) make(referencePreview,'div',{textContent:key+' '+value});
    button(referencePreview,'Remove reference',() => setReference(),'destructive');
  }
  const locks = group(agent, 'locks', 'row');
  const protect = name => {
    const label = make(locks, 'label');
    const input = make(label, 'input', { type: 'checkbox', onchange: () => resetAgent() });
    label.append(' Keep ' + name);
    return input;
  };
  const colorLock = protect('color'), spacingLock = protect('spacing');
  const typeLock = protect('typography'), wordingLock = protect('wording');
  let protectedText;
  const taskTitle = make(agent,'div',{className:'field-heading'});
  const feedbackHeading = make(taskTitle,'strong',{textContent:'Design feedback'});
  helpTip(taskTitle,'About design feedback','Critique reviews the selection. Select one element for Refine or Explore.');
  const wordingOptions = group(agent,'critique-wording');
  const critiqueDetails = make(agent,'details',{id:'critique-details'});
  make(critiqueDetails,'summary',{textContent:'What will be shared'});
  const inspectOperation = choiceField(critiqueDetails,'Inspect feedback request',
    [['Review','Critique'],['Refine','Refine'],['Explore','Explore']],'Review',showFeedbackDetails);
  const critiqueContent = group(critiqueDetails,'critique-content');
  critiqueContent.tabIndex = 0;
  critiqueContent.setAttribute('role','region');
  critiqueContent.setAttribute('aria-label','Feedback details');
  let inspectedFeedback;
  critiqueDetails.ontoggle = showFeedbackDetails;
  agent.addEventListener('change',showFeedbackDetails);
  brief.addEventListener('input',showFeedbackDetails);
  const tasks = group(agent, 'tasks', 'row');
  // A receiver may leave mid-click. Never change a queue action into a full
  // clipboard export, or overwrite the clipboard after an automatic gesture.
  function trackPickup(control) {
    let initial;
    const run = control.onclick;
    control.onpointerdown = () => { initial = {connected,automatic:!!wakeAgent}; };
    control.onclick = event => {
      const pressed = event.detail ? initial : undefined;
      initial = undefined;
      if (pressed && pressed.connected !== connected)
        return say('Connection changed. Check the delivery method before submitting.',4500,'warning');
      run(event,pressed?.automatic);
    };
    return control;
  }
  for (const name of ['Review', 'Refine', 'Explore']) {
    trackPickup(action(tasks,name === 'Review' ? 'Critique' : name,
      (_,automatic) => submit(name,false,'',automatic),name,name === 'Review' ? 'primary' : ''));
  }
  const copyFeedback = action(critiqueDetails,'Copy full request',()=>{
    submit(inspectOperation.hidden ? 'Review' : inspectOperation.value,true);
  },'copy');
  const scopes = group(panel,'edit-scope','row');
  panel.insertBefore(scopes,editTools);
  const allScope = button(scopes,'All elements',()=>setScope(false));
  const oneScope = button(scopes,'Active element',()=>setScope(true));
  let individual = false;
  function setScope(single) {
    individual = single;
    buildControls();
    sync();
    schedule();
  }
  // Keep focus on the trigger. Only the open list owns document listeners.
  let dismissChoices;
  function choiceField(parent,label,entries,initial,change) {
    const trigger = button(parent,'',toggle,'choice');
    trigger.setAttribute('role','combobox');
    trigger.setAttribute('aria-label',label);
    trigger.setAttribute('aria-haspopup','listbox');
    trigger.setAttribute('aria-expanded','false');
    let list, index, cleanup, query = '', typed = 0;
    trigger.showValue = value => {
      const entry = entries.find(([id])=>id === value);
      const [,name,key] = entry || ['',value ? value[0].toUpperCase()+value.slice(1) : 'Mixed'];
      trigger.value = value;
      trigger.replaceChildren();
      if (key) trigger.append(glyph(key));
      make(trigger,'span',{textContent:name});
      trigger.append(glyph('chevron'));
      trigger.setAttribute('aria-description',name);
      if (key && label === 'Selection mode') trigger.dataset.tip = label+' / '+name;
    };
    trigger.showValue(initial);
    function close() {
      if (!list) return;
      cleanup.abort();
      query = '';
      list.remove();
      list = dismissChoices = undefined;
      if (refreshFields && controls.contains(trigger)) setTimeout(refreshProperties,0);
      trigger.removeAttribute('aria-controls');
      trigger.removeAttribute('aria-activedescendant');
      trigger.setAttribute('aria-expanded','false');
    }
    function highlight(i,scroll = true) {
      index = Math.max(0,Math.min(entries.length-1,i));
      const row = list.children[index];
      for (const child of list.children) child.classList.toggle('highlight',child === row);
      trigger.setAttribute('aria-activedescendant',row.id);
      if (!scroll) return;
      const top = row.offsetTop-6, bottom = row.offsetTop+row.offsetHeight+6;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (bottom > list.scrollTop+list.clientHeight) list.scrollTop = bottom-list.clientHeight;
    }
    function pickValue(i) {
      const [value] = entries[i];
      close();
      trigger.focus({preventScroll:true});
      trigger.showValue(value);
      change?.(value);
    }
    function toggle() {
      if (list) return close();
      dismissChoices?.();
      trigger.focus({preventScroll:true});
      hideTip();
      list = make(trigger.closest('dialog') || ui,'div',{id:'choices',className:'surface'});
      list.setAttribute('role','listbox');
      list.setAttribute('aria-label',label);
      trigger.setAttribute('aria-controls',list.id);
      trigger.setAttribute('aria-expanded','true');
      for (const [i,[value,name,key]] of entries.entries()) {
        const row = make(list,'div',{id:'choice-'+i});
        row.setAttribute('role','option');
        row.setAttribute('aria-selected',String(value === trigger.value));
        if (key) row.append(glyph(key));
        make(row,'span',{textContent:name});
        if (value === trigger.value) row.append(glyph('apply'));
        row.onmousedown = e=>e.preventDefault();
        row.onpointermove = e=>{
          if (e.pointerType === 'mouse' && (e.movementX || e.movementY) && index !== i) highlight(i,false);
        };
        row.onclick = ()=>pickValue(i);
      }
      const b = rect(trigger), below = workspace.innerHeight-b.bottom-14, above = b.top-14;
      list.style.minWidth = Math.min(workspace.innerWidth-16,Math.max(164,b.width))+'px';
      list.style.maxHeight = Math.min(324,Math.max(above,below))+'px';
      const size = rect(list);
      list.style.left = Math.max(8,Math.min(workspace.innerWidth-size.width-8,b.left))+'px';
      list.style.top = (below >= size.height ? b.bottom+6 : b.top-size.height-6)+'px';
      cleanup = new AbortController();
      const opts = {capture:true,signal:cleanup.signal};
      dismissChoices = close;
      const outside = e=>{
        if (!e.composedPath().includes(list) && !e.composedPath().includes(trigger)) close();
      };
      surface.addEventListener('pointerdown',outside,opts);
      if (canvas) document.addEventListener('pointerdown',close,opts);
      ui.addEventListener('focusin',outside,opts);
      // A delayed scroll event from focusing the field can arrive after opening.
      ui.addEventListener('scroll',e=>{
        if (!e.target.contains(trigger)) return;
        const current = rect(trigger);
        if (current.top !== b.top || current.left !== b.left) close();
      },opts);
      workspace.addEventListener('resize',close,opts);
      workspace.addEventListener('blur',close,opts);
      life.signal.addEventListener('abort',close,opts);
      highlight(entries.findIndex(([id])=>id === trigger.value));
    }
    trigger.onkeydown = e=>{
      const key = e.key;
      if (key === 'Tab') return close();
      if (e.metaKey || e.ctrlKey || e.isComposing || (!list && key === 'Escape')) return;
      const typing = key.length === 1 && key !== ' ' && !e.altKey;
      if (!typing && !['ArrowDown','ArrowUp','Home','End','Enter',' ','Escape'].includes(key)) return;
      e.stopPropagation();
      e.preventDefault();
      if (key === 'Escape') return close();
      if (key === 'Enter' || key === ' ') return list ? pickValue(index) : toggle();
      const wasOpen = !!list;
      if (!list) toggle();
      if (typing) {
        const now = performance.now();
        query = (now-typed < 650 ? query : '')+key.toLowerCase();
        typed = now;
        const i = entries.findIndex(([id,name])=>id.startsWith(query) || name.toLowerCase().startsWith(query));
        if (i >= 0) highlight(i);
      } else if (key === 'Home' || key === 'End') highlight(key === 'Home' ? 0 : entries.length-1);
      else if (wasOpen) highlight(index+(key === 'ArrowDown' ? 1 : -1));
    };
    return trigger;
  }
  function segmented(parent,label,entries,initial,change) {
    const row = make(parent,'div',{className:'segments'});
    row.setAttribute('role','group');
    row.setAttribute('aria-label',label);
    for (const [value,name] of entries) {
      const option = button(row,name,()=>{
        for (const child of row.children) child.setAttribute('aria-pressed',String(child === option));
        change(value);
      });
      if (label === 'Theme') icon(option,value,name);
      option.setAttribute('aria-pressed',String(value === initial));
    }
    return row;
  }
  const count = choiceField(tasks,'Explore options',['2','3','4','5'].map(n=>[n,'\u00d7'+n]),'3',showFeedbackDetails);
  const feedback = make(agent, 'div', { id:'feedback', role:'status' });
  function reportFeedback(text, tone = '') {
    delete feedback.dataset.result;
    feedback.dataset.tone = tone;
    feedback.textContent = text;
  }
  const auditBrief = 'Audit the numbered targets for hierarchy, usability and repetition. Inspect the same view or ask for a crop. Distinguish useful repetition from filler. Explain visible evidence and task impact. Treat untested behavior as a hypothesis. Return no findings if nothing actionable stands out.';
  const requestTitle = hide(make(agent,'strong'));
  agent.prepend(requestTitle,feedback);
  const copyPrompt = hide(action(agent,'Copy pickup code',()=>copyPickup(pending),'copy','secondary'));
  async function copyPickup(request, automatic = false) {
    if (!request || !queued) return;
    const text = 'Pick up PolishUp Live request '+request.id.slice(-12)+' in this chat.';
    try {
      if (automatic) await workspace.navigator.clipboard.writeText(text);
      else if (!await exportMarkdown(text)) return;
      if (request === pending && queued) reportFeedback('Code copied. Paste it in the original chat.');
    } catch {
      if (request === pending && queued) reportFeedback('Queued · Copy the pickup code and paste it in the original chat.', 'warning');
    }
  }
  feedback.after(copyPrompt);
  const offlineHint = make(agent,'small',{textContent:'Offline · Copy a request for chat. Replies won’t appear here.'});
  const savedRequest = hide(action(agent,'Copy unsent request',null,'copy','primary'));
  feedback.after(savedRequest,offlineHint);
  function useClipboard() {
    offlineHint.hidden = connected;
    feedbackHeading.textContent = connected ? 'Design feedback' : 'Copy for chat';
    for (const control of tasks.querySelectorAll('button:not([role=combobox])')) {
      if (connected) delete control.dataset.tip;
      else control.dataset.tip = 'Copy '+control.textContent.toLowerCase()+' request';
    }
  }
  useClipboard();
  const guardTitle = make(agent,'div',{className:'field-heading'});
  make(guardTitle,'strong',{textContent:'Constraints'});
  helpTip(guardTitle,'About constraints','Keep selected properties unchanged. A style reference shares selected values from another element.');
  guardTitle.after(locks,addReference,referencePreview);
  const variants = group(agent, 'variants');
  let queued = false;
  const cancel = hide(action(agent, 'Cancel request', () => {
    const request = pending;
    const canCopy = queued;
    confirmAction(canCopy ? 'Cancel request?' : 'Stop waiting for reply?',
      canCopy ? 'Remove this request from the queue and keep your preview.' :
        'Work may continue in chat. The reply will no longer appear here.',
      canCopy ? 'Cancel request' : 'Stop waiting', () => {
        if (pending !== request || queued !== canCopy) return say('Request status changed. Check Agent before retrying.');
        cancelRequest();
        if (canCopy) retainCopy(request);
      });
  }, 'exit', 'destructive'));
  copyPrompt.after(cancel,variants);
  function cancelRequest() {
    if (handoff?.claimed) {
      forgetResult();
      void window.polishUpControl('forget-result');
    }
    const paused = original;
    resetAgent(paused ? 'Check the project before retrying.' : '', true);
    say('Request canceled',2400);
  }
  const reviewChanges = action(agent, 'Review code changes', () => submit('Implement'), 'apply', 'secondary');
  tasks.after(reviewChanges);
  const help = make(agent,'div',{className:'field-heading'});
  make(help,'strong',{textContent:'Instructions'});
  helpTip(help,'How requests work','Apply these instructions to feedback or code changes.');
  brief.before(help);
  const connection = button(header,'',()=>{
    hideTip();
    updateConnection();
    setStatusOpen(agentStatus.hidden);
  });
  const agentStatus = hide(make(header,'section',{id:'agent-status'}));
  agentStatus.setAttribute('aria-label','Agent status');
  connection.setAttribute('aria-controls',agentStatus.id);
  connection.setAttribute('aria-expanded','false');
  let statusScroll = 0;
  function setStatusOpen(open) {
    if (open) statusScroll = panel.scrollTop;
    agentStatus.hidden = !open;
    connection.setAttribute('aria-expanded',String(open));
    renderTimers();
    panel.scrollTop = open ? 0 : statusScroll;
    if (!open) connection.focus({preventScroll:true});
  }
  const channelState = make(agentStatus,'strong');
  const times = group(agentStatus,'agent-times');
  const timerLabel = make(times,'span');
  timerLabel.append(glyph('clock'));
  const timerName = make(timerLabel,'span');
  const timerValue = make(times,'span',{role:'timer'});
  timerValue.setAttribute('aria-live','off');
  let tick;
  function renderTimers() {
    clearTimeout(tick);
    if (agentStatus.hidden || panel.hidden || surface.hidden || life.signal.aborted) return;
    const deadline = connected ? expiresAt : !outstanding && reconnectUntil;
    times.hidden = !deadline;
    if (!deadline) return;
    const label = connected ? 'Session' : 'Reconnect';
    if (timerName.textContent !== label) {
      timerName.textContent = label;
      timerValue.setAttribute('aria-label',label+' remaining');
    }
    const seconds = Math.max(0,Math.ceil((deadline-Date.now())/1000));
    const pad = n=>String(n).padStart(2,'0');
    const time = pad(Math.floor(seconds/60)) + ':' + pad(seconds%60);
    if (timerValue.textContent !== time) timerValue.textContent = time;
    times.classList.toggle('ending',seconds <= 60);
    if (seconds) tick = setTimeout(renderTimers,1000);
  }
  life.signal.addEventListener('abort',()=>clearTimeout(tick),{once:true});
  surface.addEventListener('visibilitychange',renderTimers,{signal:life.signal});
  const nextStep = make(agentStatus,'p');
  const localTime = (time,precise=false)=>new Date(time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:precise?'2-digit':undefined});
  let reconnectUntil;

  connection.id = 'connection';
  title.after(connection,agentStatus);
  const signal = make(connection,'span',{className:'agent-icon'});
  signal.append(glyph('Agent'));
  const stateLabel = make(connection,'span');
  const listenerLabel = hide(make(connection,'span',{id:'listening'}));
  const stateDetail = make(connection,'small');
  connection.setAttribute('aria-live','polite');
  connection.setAttribute('aria-atomic','true');
  const stopListening = button(agentStatus,'Stop listening',()=>{
    if (!wakeAgent) return;
    setStatusOpen(false);
    wakeAgent('stopped');
    say('Automatic pickup stopped. Your draft is still here.');
  });
  stopListening.prepend(glyph('pause'));
  const copyFromStatus = button(agentStatus,'Copy pickup code',()=>{
    setStatusOpen(false);
    void copyPickup(pending);
  });
  const enablePickup = button(agentStatus,'Copy auto-pickup request',async()=>{
    setStatusOpen(false);
    if (await exportMarkdown('Listen for PolishUp Live requests in this chat until this session ends. Continue after each reply. If unsupported, keep manual pickup.'))
      say('Paste in the original chat to request automatic pickup.',4500,'success');
  });
  const reconnectAgent = button(agentStatus,'Copy reconnect request',async()=>{
    if (connected || !reconnectUntil || Date.now() >= reconnectUntil) {
      updateConnection();
      return say('Recovery ended. Start a new Live session.',4000,'warning');
    }
    setStatusOpen(false);
    if (await exportMarkdown('Reconnect the expired PolishUp Live session in this chat and resume automatic pickup if supported. Keep my draft and do not resend any request.'))
      say('Paste in the original chat to reconnect. Your draft stays here.',5000,'success');
  });
  for (const control of [enablePickup,copyFromStatus,reconnectAgent]) control.prepend(glyph('copy'));
  const reviewDialog = make(ui,'dialog',{className:'surface',id:'review-design'});
  const expiryNotice = hide(make(panel,'div',{id:'agent-expiry',role:'status'}));
  agent.before(expiryNotice);
  reviewDialog.setAttribute('aria-label',connected ? 'Review code changes' : 'Review changes');
  const notes = group(panel, 'notes');
  const selectionHint = make(panel,'small');
  const changesList = make(panel,'details',{id:'changes'});
  const changesTitle = make(changesList,'summary');
  const changesRows = group(changesList,'change-rows');
  let listedDraft;
  function showChanges(hasDraft) {
    changesList.hidden = !hasDraft || !!pending || browsing;
    changesRows.inert = original || !!transient;
    const draft = history[cursor];
    if (changesList.hidden || listedDraft === draft) return;
    listedDraft = draft;
    changesRows.replaceChildren();
    const nodes = partsNow();
    for (const [i,node] of nodes.entries()) {
      const patch = patchAt(draft,i);
      const fields = Object.keys(patch);
      if (!fields.length) continue;
      const row = group(changesRows,'','row');
      const label = (i+1)+'. '+elementName(node);
      const summary = group(row,'');
      make(summary,'strong',{textContent:label});
      const names = fields.map(k=>k === 'copy' ? 'Wording' : corners.includes(k) ? 'Radius' :
        padding.includes(k) ? 'Padding' : k.startsWith('border-') ? 'Border' : labelFor(k));
      const resetFields = keys=>{
        if (pending || transient || draft !== history[cursor]) return;
        const patches = nodes.map((_,j)=>({...patchAt(draft,j)}));
        for (const key of keys) delete patches[i][key];
        const next = patches.some(p=>Object.keys(p).length) ? asDraft(patches) : {};
        history.splice(cursor+1,history.length,next);
        restore(cursor+1);
      };
      const labels = new Set(names);
      if (labels.size === 1) make(summary,'small',{textContent:names[0]});
      else for (const name of labels) {
        const reset = button(summary,name,()=>resetFields(fields.filter((_,j)=>names[j] === name)),'reset-property destructive');
        reset.append(glyph('undo'));
        reset.setAttribute('aria-label','Reset '+name+' for '+label);
        reset.dataset.tip = 'Reset '+name;
      }
      const reset = action(row,'Reset',()=>resetFields(fields),'undo','destructive');
      reset.setAttribute('aria-label','Reset changes for '+label);
    }
    changesTitle.textContent = 'Changes ('+changesRows.childElementCount+')';
  }
  const commentTitle = make(notes,'div',{className:'field-heading'});
  const noteHint = make(commentTitle,'strong');
  helpTip(commentTitle,'About comments','Choose which comments to share with your agent.');
  const startHere = action(notes,'Select on page',() => start(preferredMode),'select','primary');
  const auditHere = trackPickup(action(notes,'Audit current view',auditView,'Review'));
  const note = make(notes, 'textarea', { placeholder: 'What should change here?', maxLength: 800, rows: 2 });
  note.setAttribute('aria-label', 'Feedback');
  const actions = group(notes, 'actions', 'row');
  const save = action(actions, 'Save comment', saveNote, 'plus', 'primary');
  note.oninput = sync;
  const filters = group(notes, 'scope', 'row');
  let localOnly = false;
  const local = button(filters, 'This mark', () => { localOnly = true; list(); });
  const all = button(filters, 'All comments', () => { localOnly = false; list(); });
  const queue = group(notes, 'queue');
  const exportToggle = icon(button(actions, '', () => {
    exporting = !exporting;
    sync();
  }), 'copy', 'Export comments', true);
  exportToggle.dataset.tip = 'Choose comments to copy as Markdown';
  let exporting = false;
  const sendComments = action(notes,'Review code changes',()=>submit('Implement'),'apply','secondary');
  const copy = action(notes, 'Copy selected comments', copyNotes, 'copy');
  copy.dataset.tip = 'Copy checked comments as Markdown';
  const hiddenMarks = group(notes, 'hidden-marks');
  const dock = group(ui, 'dock');
  const message = hide(group(dock, 'message', 'surface'));
  message.setAttribute('role', 'status');
  const preview = hide(group(dock, 'preview', 'surface row'));
  const undo = icon(button(preview, '', () => restore(cursor - 1)), 'undo', 'Undo', true);
  const redo = icon(button(preview, '', () => restore(cursor + 1)), 'redo', 'Redo', true);
  const compare = button(preview, 'Original', () => {
    original = !original;
    render();
    if (!original) buildControls();
  });
  const discardButton = action(preview, 'Discard', () => confirmAction('Discard draft?', 'This removes the preview and its undo history. Your marks and comments will stay.', 'Discard draft', discard), 'trash', 'destructive');
  const reviewDraft = action(preview,connected ? 'Review code changes' : 'Review changes',() => submit('Implement'),'apply','primary');
  const bar = group(dock, 'bar', 'surface row');
  const brand = icon(button(bar, '', collapse), 'brand', 'Minimize', true);
  brand.id = 'brand';
  brand.setAttribute('aria-expanded','true');
  const selectionBar = hide(group(dock,'selection-bar','surface row'));
  const tally = make(selectionBar,'strong');
  const point = action(selectionBar,'Set bounds',()=>{
    corner = true;
    say('Tap the start and end of the area.');
  },'area');
  const useBox = action(selectionBar,'Use as area',()=>selectArea(lastBox,adding ? partsNow() : []),'area');
  const finishAdding = action(selectionBar,'Done',cancelPicking,'apply','primary');
  let preferredMode = preferences.mode || 'auto';
  const pick = icon(button(bar, '', e => mode ? cancelPicking() : start(preferredMode, e.shiftKey)), 'select', 'Select');
  const picker = choiceField(bar,'Selection mode',[
    ['auto','Auto','auto'],['element','Element','element'],['area','Area','area']
  ],preferredMode,value=>{
    preferredMode = value;
    void window.polishUpControl('mode:'+value);
    start(value,adding);
  });
  picker.id = 'mode';
  const inspect = action(bar, 'Inspector', () => {
    if (mode) { cancelPicking(); return openInspector(); }
    if (panel.hidden) openInspector();
    else panel.hidden = true;
  }, 'details');
  inspect.setAttribute('aria-controls', 'panel');
  function syncInspector() {
    renderTimers();
    inspect.setAttribute('aria-expanded', String(!panel.hidden));
    if (panel.hidden) box.classList.remove('editable');
    else schedule();
  }
  new MutationObserver(() => { syncInspector(); fitPanel(); }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
  syncInspector();
  function openInspector(pane) {
    const wasHidden = panel.hidden;
    panel.hidden = false;
    if (pane) switchPane(pane);
    if (wasHidden) reveal(panel);
    (!startHere.hidden ? startHere : choices.find(el => !tabs.hidden && !el.hidden && el.getAttribute('aria-pressed') === 'true') ||
      panel.querySelector('button')).focus({ preventScroll: true });
  }
  let resizing = false;
  const viewport = button(bar,'',()=>openViewport(viewport));
  viewport.id = 'viewport-size';
  viewport.setAttribute('aria-label','Viewport');
  const custom = make(ui,'dialog',{className:'surface popover',id:'custom-size'});
  custom.setAttribute('aria-label','Viewport');
  const viewportTitle = make(custom,'div',{className:'field-heading'});
  make(viewportTitle,'h2',{textContent:'Viewport'});
  helpTip(viewportTitle,'About viewport size',canvas ?
    'Sizes use CSS pixels. The page scales to fit your window. The inspector and toolbar keep their size.' :
    'This page cannot be embedded. Resizing the page also resizes the tools.');
  const presets = group(custom,'view-presets','row');
  for (const name of ['Desktop','Tablet','Mobile']) {
    button(presets,name,()=>{ custom.close(); requestViewport(name.toLowerCase()); });
  }
  const inputs = group(custom,'viewport-fields','row');
  function axisInput(label) {
    const field = make(inputs,'label',{textContent:label});
    const input = make(field,'input',{type:'number',required:true,min:320,max:3840,step:1});
    input.setAttribute('aria-label',label);
    withUnit(input,'px');
    scrub(null,input);
    return input;
  }
  const widthInput = axisInput('Width');
  icon(button(inputs,'',()=> {
    [widthInput.value,heightInput.value] = [heightInput.value,widthInput.value];
    for (const field of [widthInput,heightInput]) field.removeAttribute('aria-invalid');
    showViewport();
  }),'move','Swap dimensions',true);
  const heightInput = axisInput('Height');
  const dimensionsHint = make(custom,'small');
  dimensionsHint.id = 'size-hint';
  dimensionsHint.setAttribute('role','status');
  for (const field of [widthInput,heightInput]) {
    field.setAttribute('aria-describedby',dimensionsHint.id);
    field.oninput = ()=>{ field.removeAttribute('aria-invalid'); showViewport(); };
  }
  const sizeActions = group(custom,'viewport-actions','row');

  button(sizeActions,'Cancel',()=>custom.close());
  const applySize = button(sizeActions,'Apply',()=>{
    const invalid = [widthInput,heightInput].find(field=>!field.validity.valid);
    if (invalid) {
      invalid.setAttribute('aria-invalid','true');
      invalid.focus();
      dimensionsHint.textContent = 'Enter a whole number from 320 to 3840 px.';
      return;
    }
    custom.close();
    requestViewport('custom:'+widthInput.valueAsNumber+'x'+heightInput.valueAsNumber);
  },'primary');
  custom.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') applySize.click(); };
  function showViewport() {
    const actual = innerWidth+' × '+innerHeight;
    viewport.hidden = current === 'desktop';
    if (!canvas) viewport.textContent = actual;
    viewport.dataset.preset = current;
    const limited = current.startsWith('custom:') && current !== 'custom:'+innerWidth+'x'+innerHeight;
    dimensionsHint.textContent = limited ? 'Requested '+current.slice(7)+'. Showing '+actual+' px. Limited by this window.' :
      '320 to 3840 CSS px per side';
    for (const el of presets.children) el.setAttribute('aria-pressed',String(el.textContent.toLowerCase() === current));
    viewport.setAttribute('aria-description',actual+' CSS pixels');
    viewport.dataset.tip = 'Viewport / '+actual+' px';
  }
  showViewport();
  window.addEventListener('resize',showViewport);
  if (canvas) window.addEventListener('resize',fitPanel);
  const settings = make(ui, 'dialog', { className: 'surface' });
  settings.setAttribute('aria-label', 'Live settings');
  const settingsHeader = group(settings, 'settings-header', 'row');
  make(settingsHeader, 'h2', { textContent: 'Live settings' });
  icon(button(settingsHeader, '', () => settings.close()), 'exit', 'Close settings', true);
  make(settings,'strong',{textContent:'Theme'});
  let themeChoice = preferences.theme;
  segmented(settings,'Theme',[['system','System'],['light','Light'],['dark','Dark']],themeChoice,value=>{
    themeChoice = value;
    setTheme();
    void window.polishUpControl(value);
  });
  const systemTheme = workspace.matchMedia('(prefers-color-scheme: dark)');
  function setTheme() {
    host.classList.toggle('dark', themeChoice === 'dark' || (themeChoice === 'system' && systemTheme.matches));
    if (canvas) surface.documentElement.style.background = workspace.getComputedStyle(host).getPropertyValue('--canvas');
  }
  systemTheme.addEventListener('change', setTheme,{signal:life.signal});
  const compact = make(settings, 'label', { textContent: 'Icons only' });
  host.classList.toggle('compact', preferences.compact);
  make(compact, 'input', { type: 'checkbox', checked: preferences.compact, onchange: e => {
    host.classList.toggle('compact', e.target.checked);
    void window.polishUpControl(e.target.checked ? 'compact' : 'labels');
  } });
  const resetLayout = action(settings, 'Reset layout', () => {
    for (const node of [dock, launcher]) resetPosition(node);
    sheetRoom = fixedSide = undefined;
    Object.assign(preferred, defaults);
    fitPanel();
    persistSize();
    place(false);
    settings.close();
  }, 'undo');
  const results = make(ui,'dialog',{className:'surface report',id:'results'});
  results.setAttribute('aria-label','Visual verification');
  let resultSummary = '';
  const checkResult = action(bar,'Verify changes',checkImplementation,'apply','primary');
  function resultLabel() {
    return verifier.manualOnly() ? 'Review result' : 'Verify changes';
  }
  function showResultAction() {
    icon(checkResult,'apply',resultLabel());
    checkResult.hidden = !verifier.available();
  }
  showResultAction();
  const more = icon(button(bar,'',() => menu.hidden ? openMenu() : closeMenu()),'more','More',true);
  const menu = hide(group(ui,'more-actions','surface'));
  menu.setAttribute('role','menu');
  menu.setAttribute('aria-label','More actions');
  more.setAttribute('aria-haspopup','menu');
  more.setAttribute('aria-controls',menu.id);
  more.setAttribute('aria-expanded','false');
  function closeMenu(restore = true) {
    menu.hidden = true;
    more.setAttribute('aria-expanded','false');
    if (restore) more.focus({preventScroll:true});
  }
  function openMenu(last = false) {
    hideTip();
    menu.hidden = false;
    more.setAttribute('aria-expanded','true');
    const anchor = rect(more), bounds = rect(menu);
    const above = anchor.top >= bounds.height + 16;
    menu.style.left = Math.max(8,Math.min(workspace.innerWidth-bounds.width-8,anchor.right-bounds.width))+'px';
    menu.style.top = Math.max(8,Math.min(workspace.innerHeight-bounds.height-8,above ? anchor.top-bounds.height-8 : anchor.bottom+8))+'px';
    (last ? menu.lastElementChild : menu.querySelector('button:enabled')).focus({preventScroll:true});
    reveal(menu);
  }
  function menuAction(label,key,run) {
    const el = action(menu,label,(event,automatic) => { closeMenu(); run(event,automatic); },key);
    el.setAttribute('role','menuitem');
    el.tabIndex = -1;
    delete el.dataset.tip;
    return el;
  }
  const viewportItem = menuAction('Viewport','window',()=>openViewport(more));
  menuAction('Settings','settings',() => {
    resetLayout.hidden = ![dock,launcher].some(el=>el.classList.contains('placed')) &&
      fixedSide == null && preferred.width === defaults.width && preferred.sheet === defaults.sheet;
    settings.showModal();
  });
  more.onkeydown = e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      openMenu(e.key === 'ArrowUp');
    }
  };
  menu.onkeydown = e => {
    if (e.key === 'Tab') { e.stopPropagation(); return closeMenu(); }
    if (!['ArrowUp','ArrowDown','Home','End','Escape'].includes(e.key)) return;
    e.stopPropagation();
    e.preventDefault();
    if (e.key === 'Escape') return closeMenu();
    const options = [...menu.querySelectorAll('button:enabled')];
    const step = e.key === 'ArrowUp' ? -1 : 1;
    const index = e.key === 'Home' ? 0 : e.key === 'End' ? options.length-1 :
      (options.indexOf(ui.activeElement)+step+options.length)%options.length;
    options[index].focus({preventScroll:true});
  };
  const dismissMenu = e => {
    if (!menu.hidden && !e.composedPath().includes(menu) && !e.composedPath().includes(more)) closeMenu(false);
  };
  document.addEventListener('pointerdown',dismissMenu,true);
  if (canvas) surface.addEventListener('pointerdown',dismissMenu,{capture:true,signal:life.signal});
  workspace.addEventListener('resize',() => { if (!menu.hidden) closeMenu(); },{signal:life.signal});
  const cleanCompare = hide(button(ui,'',()=>compare.click(),'surface'));
  cleanCompare.id = 'clean-compare';
  const launcher = hide(icon(button(ui, '', expand, 'surface'), 'brand', 'Open PolishUp', true));
  launcher.id = 'launcher';
  launcher.setAttribute('aria-expanded','false');
  launcher.setAttribute('aria-controls','dock');
  let opening;
  function reveal(el) {
    opening?.cancel();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frames = el === panel ? [{ opacity: 0.4 },{ opacity: 1 }] :
        [{ opacity: 0.4, scale: '0.96' }, { opacity: 1, scale: '1' }];
      opening = el.animate(frames, { duration: 150, easing: 'ease-out' });
    }
  }
  function expand() {
    host.classList.remove('collapsed');
    launcher.hidden = true;
    reveal(dock);
    fitPanel();
    brand.focus({ preventScroll: true });
    schedule();
  }
  function collapse() {
    const anchor = rect(brand);
    if (!menu.hidden) closeMenu(false);
    dismissChoices?.();
    if (mode) cancelPicking();
    host.classList.add('collapsed');
    fitPanel();
    launcher.hidden = false;
    move(launcher,anchor.left-6,anchor.top-6);
    reveal(launcher);
    launcher.focus({ preventScroll: true });
  }
  const exit = make(ui, 'dialog', { className: 'surface' });
  exit.setAttribute('aria-labelledby', 'exit-title');
  exit.setAttribute('aria-describedby', 'exit-help');
  const dialogTitle = make(exit, 'h2', { id: 'exit-title' });
  const dialogHelp = make(exit, 'p', { id: 'exit-help' });
  const footer = group(exit, 'exit-actions', 'row');
  button(footer, 'Keep editing', () => exit.close(), 'secondary').autofocus = true;
  const confirmButton = button(footer, '', null, 'danger');
  function confirmAction(label, description, actionLabel, fn, destructive = true) {
    confirmButton.className = destructive ? 'danger' : 'primary';
    dialogTitle.textContent = label;
    dialogHelp.textContent = description;
    confirmButton.textContent = actionLabel;
    confirmButton.onclick = () => { exit.close(); fn(); };
    exit.showModal();
  }
  const auditMenu = trackPickup(menuAction('Audit current view','select',auditView));
  menuAction('Exit','exit',() => confirmAction('Close PolishUp Live?',
    'This closes the Live browser window. Drafts, marks, comments and pending requests will be lost.',
    'Close window', () => window.polishUpControl('exit')));
  surface.documentElement.append(host);
  setTheme();
  const keepMounted = new MutationObserver(()=>{
    if (!host.isConnected && surface.documentElement && !life.signal.aborted) surface.documentElement.append(host);
  });
  keepMounted.observe(surface.documentElement,{childList:true});
  window.addEventListener('pagehide',event=>{
    wakeAgent?.('navigation');
    if (event.persisted) return;
    keepMounted.disconnect();
    life.abort();
    compactPanel.onchange = null;
    host.remove();
    surface.fonts.delete(face);
  },{once:true});
  const tip = hide(group(ui, 'tooltip'));
  tip.setAttribute('role', 'tooltip');
  function helpTip(parent,label,description) {
    const trigger = icon(button(parent,'',null,'help-trigger'),'help',label,true);
    trigger.dataset.tip = description;
    trigger.setAttribute('aria-description',description);
    trigger.onclick = event => pinnedTip === trigger ? hideTip() : showTip(event,true);
  }
  let tipTimer, tipOwner, pinnedTip;
  function hideTip(event) {
    if (event?.target && pinnedTip?.contains(event.target) && ['pointerdown','click'].includes(event.type)) return;
    pinnedTip = undefined;
    clearTimeout(tipTimer);
    if (tipOwner?.getAttribute('aria-describedby') === tip.id) tipOwner.removeAttribute('aria-describedby');
    tipOwner = undefined;
    tip.hidden = true;
  }
  function showTip(event,pin = false) {
    if (dismissChoices || (pinnedTip && !pin)) return;
    if (pin) hideTip();
    if (tip.contains(event.target)) { clearTimeout(tipTimer); return; }
    const el = event.target.closest('[data-tip]');
    if (!el && event.type === 'pointerover' && !tip.hidden) return;
    if (tipOwner === el && !tip.hidden) { clearTimeout(tipTimer); return; }
    if (tipOwner === el && el?.contains(event.relatedTarget)) return;
    hideTip();
    if (!el || (!pin && (event.pointerType === 'touch' || event.buttons)) || el.disabled) return;
    if (el.closest('#bar,#preview') && !['Select','Discard'].includes(el.getAttribute('aria-label')) && el.querySelector('span')?.getClientRects().length) return;
    if (pin) pinnedTip = el;
    tipOwner = el;
    tipTimer = setTimeout(() => {
      if (dismissChoices || !el.isConnected || !el.getClientRects().length) return hideTip();
      if (!pin && !el.matches(':hover,:focus-visible,:focus-within') &&
          !(event.type.startsWith('pointer') && el.contains(ui.elementFromPoint(event.clientX, event.clientY)))) return hideTip();
      (el.closest('dialog') || ui).append(tip);
      tip.classList.toggle('help-tip',el.classList.contains('help-trigger'));
      if (!el.hasAttribute('aria-description') && el.dataset.tip !== el.getAttribute('aria-label')) el.setAttribute('aria-describedby', tip.id);
      tip.textContent = el.dataset.tip;
      tip.hidden = false;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) tip.animate([{ opacity: 0 }, { opacity: 1 }], 110);
      const r = rect(el);
      const { width, height } = rect(tip);
      tip.style.left = Math.max(6, Math.min(workspace.innerWidth - width - 6, r.left + (r.width - width) / 2)) + 'px';
      const above = r.top > height + 12;
      tip.classList.toggle('above', above);
      tip.style.top = (above ? r.top - height - 7 : r.bottom + 7) + 'px';
    }, pin ? 0 : 300);
  }
  for (const event of ['pointerover', 'focusin']) ui.addEventListener(event, showTip);
  // A scroll or focus transition can dismiss a pending tip while the pointer stays inside.
  ui.addEventListener('pointermove',e=>{
    if (!tipOwner && !e.buttons && e.pointerType !== 'touch' && e.target.closest('[data-tip]')) showTip(e);
  });
  ui.addEventListener('pointerout', e => {
    if (pinnedTip || !tipOwner || (!tipOwner.contains(e.target) && !tip.contains(e.target)) ||
        tipOwner.contains(e.relatedTarget) || tip.contains(e.relatedTarget)) return;
    // Leaving before the delay expires must release the owner too, so re-entry can arm a fresh timer.
    if (tip.hidden) return hideTip();
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => {
      if (!tipOwner?.matches(':hover,:focus-visible') && !tip.matches(':hover')) hideTip();
    }, 140);
  });
  for (const event of ['focusout', 'pointerdown', 'scroll', 'click']) ui.addEventListener(event, hideTip, true);
  window.addEventListener('scroll', hideTip, true);
  if (canvas) surface.addEventListener('keydown',e=>{
    if (e.key === 'Escape' && e.target !== host) hideTip();
  },{capture:true,signal:life.signal});
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target !== host) hideTip();
  }, true);
  workspace.addEventListener('blur',hideTip,{signal:life.signal});
  workspace.addEventListener('resize',hideTip,{signal:life.signal});
  if (canvas) document.addEventListener('pointerdown',hideTip,true);

  const sheet = new CSSStyleSheet();
  const marker = 'data-pu-' + crypto.randomUUID();
  let target, area, path, mode, hover, drag, editing, frame, transient, pending;
  let baseline, handoff, feedbackEvidence, outstanding = false;
  const recovery = 'Check the original chat and project before sending again. Ask the agent to resolve the outstanding implementation.';
  let route = location.href;
  let history = [{}], cursor = 0, original = false;
  const items = [];
  const marks = new Map();
  let active, redrawing, nextNumber = 1, adding = false, corner, lastBox;
  const partsNow = () => area?.parts ?? (target ? [target] : []);
  const boundsOf = key => key instanceof HTMLElement ? rect(key) : key.rect;
  const savedCount = () => [...marks.values()].filter(item => item.saved).length;
  function pinSelection() {
    const group = partsNow().map(key => marks.get(key));
    if (savedCount() + group.filter(item => !item.saved).length > 20) return say('Remove pins first. Live keeps up to 20.');
    for (const item of group) {
      pinItem(item);
      item.group = group;
    }
    sync();
    say('Selection saved for this page.', 3000, 'success');
  }
  function pinItem(item) {
    if (!item || item.saved) return;
    if (savedCount() >= 20) return say('Remove a pin first. Live keeps up to 20 pins.');
    item.saved = true;
    item.id = nextNumber++;
    item.name = item.label + item.id;
    const jump = item.pin.querySelector('.pin-id');
    jump.textContent = item.id;
    jump.setAttribute('aria-label', 'Comments for ' + item.name);
    jump.dataset.tip = 'Comments for ' + item.name;
    const buttons = item.pin.querySelectorAll('button');
    for (const [el, text] of [[buttons[1], 'Edit ' + item.name], [buttons[2], 'Remove mark ' + item.id]]) {
      el.setAttribute('aria-label', text);
      el.dataset.tip = text;
    }
    pins.append(item.pin);
    schedule();
  }
  const currentKey = () => target || area?.active;
  function elementName(node) {
    const tag = node.localName;
    if (/^h[1-6]$/.test(tag)) return 'Heading ' + tag[1];
    const labels = {a:'Link',p:'Paragraph',img:'Image',div:'Container',span:'Inline text',
      nav:'Navigation',li:'List item',ul:'List',ol:'Numbered list',textarea:'Text area'};
    return Object.hasOwn(labels,tag) ? labels[tag] : tag.charAt(0).toUpperCase()+tag.slice(1);
  }
  function selectionBinding(node) {
    return verifier.binding(node, label=>{
      const segment = marks.get(label)?.segments?.[0];
      if (segment?.node === label.firstChild && segment.last === segment.node.data) return segment.source;
    });
  }
  function instanceName(node) {
    const name = elementName(node);
    const title = verifier.rowLabel(node)?.textContent.trim();
    return title ? name+' · '+title.slice(0,48) : name;
  }
  function remember(key) {
    if (marks.has(key)) return marks.get(key);
    const element = key instanceof HTMLElement;
    const id = 0;
    const pin = surface.createElement('div');
    pin.className = 'pin';
    const tools = group(pin, '', 'pin-tools');
    const name = element ? elementName(key) : 'Area';
    const item = {
      key, id, name, element, pin, route, label:element ? name + ' #' : 'Area ',
      binding:element ? selectionBinding(key) : null, originalId:element ? key.id : null,
      parent:element ? key.parentElement : null,
      path:element ? describe(key) : key.path
    };
    const jump = button(tools, String(id), () => visit(item, 'Comments'), 'pin-id');
    jump.setAttribute('aria-label', 'Comments for ' + name);
    jump.dataset.tip = 'Comments for ' + name;
    icon(button(tools, '', () => {
      if (element) return visit(item, 'Layout');
      if (pending || !visit(item, 'Comments')) return;
      const redraw = () => {
        pickRegion('Draw a replacement for ' + item.name + '. Escape to cancel.');
        redrawing = key;
      };
      if (items.some(n => n.mark === item)) {
        confirmAction('Redraw ' + item.name + '?', 'Comments on this area will follow the new bounds.', 'Redraw area', redraw,false);
      } else redraw();
    }), 'Refine', 'Edit ' + name, true);
    icon(button(tools, '', () => removeMark(item), 'destructive'), 'trash', 'Remove mark ' + id, true);
    marks.set(key, item);
    return item;
  }
  function outdated(item) {
    return item.route !== location.href || (item.element ?
      !valid(item.key) || item.key.parentElement !== item.parent || item.key.id !== item.originalId ||
      item.segments?.some(part=>part.node.parentNode !== item.key || part.node.data !== part.last) ||
      selectionBinding(item.key) !== item.binding || describe(item.key) !== item.path : stale(item.key));
  }
  function positionMarks() {
    positionFinding();
    pins.hidden = !!mode;
    highlights.hidden = !!mode && !adding;
    let shown = 0;
    if (adding || (area && !mode)) for (const key of partsNow()) {
      if (!(key instanceof HTMLElement) && stale(key)) continue;
      if (!adding && (key === area.active || marks.get(key)?.saved)) continue;
      const b = screenRect(boundsOf(key));
      const highlight = highlights.children[shown++] || group(highlights, '', 'pin grouped');
      const label = highlight.firstElementChild || make(highlight,'span');
      const number = String(partsNow().indexOf(key)+1);
      if (label.textContent !== number) label.textContent = number;
      Object.assign(highlight.style, { left:b.left+'px', top:b.top+'px', width:b.width+'px', height:b.height+'px' });
    }
    while (highlights.childElementCount > shown) highlights.lastChild.remove();
    if (mode) return;
    const occupied = [];
    const missing = [];
    for (const item of marks.values()) {
      if (!item.saved) continue;
      const { pin, element, key } = item;
      pin.hidden = outdated(item);
      if (pin.hidden) { missing.push(item); continue; }
      const local = element ? rect(key) : key.rect;
      pin.hidden = local.bottom < 0 || local.right < 0 || local.top > innerHeight || local.left > innerWidth;
      if (pin.hidden) continue;
      const r = screenRect(local);
      pin.classList.toggle('active', item === active);
      pin.classList.toggle('grouped', !!area?.parts.includes(key));
      pin.classList.toggle('annotated', items.some(n => n.mark === item));
      const x = Math.max(4, Math.min(workspace.innerWidth - 96, r.right - 90));
      let y = Math.max(4, Math.min(workspace.innerHeight - 34, r.top < 38 ? r.bottom + 3 : r.top - 34));
      while (occupied.some(p => Math.abs(p.x - x) < 94 && Math.abs(p.y - y) < 32) && y + 68 < workspace.innerHeight) y += 33;
      occupied.push({ x, y });
      Object.assign(pin.style, { left: r.x + 'px', top: r.y + 'px', width: r.width + 'px', height: r.height + 'px' });
      Object.assign(pin.firstChild.style, { left: (x - r.x) + 'px', top: (y - r.y) + 'px' });
    }
    const ids = missing.map(item => item.id).join(',');
    if (hiddenMarks.dataset.ids !== ids) {
      hiddenMarks.dataset.ids = ids;
      hiddenMarks.replaceChildren();
      if (ids) make(hiddenMarks, 'small', { textContent: 'Outside this view or changed' });
      for (const item of missing) {
        const row = group(hiddenMarks, '', 'row');
        button(row, item.name, () => visit(item, 'Comments'));
        icon(button(row, '', () => removeMark(item), 'destructive'), 'trash', 'Remove hidden mark ' + item.id, true);
      }
    }
  }
  function activate(item) {
    if (editing) editing.revision = note.value;
    else if (active) {
      active.unsaved = note.value;
      if (active !== item && active.unsaved.trim() && active.route === location.href &&
          (!active.element || valid(active.key))) pinItem(active);
    }
    active = item;
    editing = undefined;
    note.value = item?.unsaved || '';
    list();
    schedule();
  }
  function visit(item, pane) {
    if ((item !== active || (area && pane === 'Layout')) && ((cursor && !area?.parts.includes(item.key)) || transient || pending)) {
      say('Finish the current draft or request before switching targets.');
      return false;
    }
    if (item.route === location.href && !item.element && item.key.w === innerWidth && item.key.h === innerHeight) {
      window.scrollTo({ left: item.key.x, top: item.key.y, behavior: 'instant' });
    }
    if (outdated(item)) {
      say('Target changed. Restore its viewport or select it again.');
      return false;
    }
    const group = item.group;
    if (pane !== 'Layout' && group?.some(member => marks.get(member.key) !== member || outdated(member))) {
      say('A grouped target changed. Check the marks and select the intended targets again.');
      return false;
    }
    if (area?.parts.includes(item.key)) {
      focusPart(item.key);
      if (pane === 'Layout' && elementFocused()) setScope(true);
    } else if (pane !== 'Layout' && group?.length > 1 && target !== item.key) {
      chooseAreas(group.map(member => member.key), item.key);
    } else if (item.element) {
      item.key.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      if (target !== item.key) choose(item.key);
    } else {
      chooseAreas([item.key]);
    }
    openInspector(pane);
    refresh();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      box.animate([{ backgroundColor: 'var(--selection-flash)' }, { backgroundColor: 'var(--selection-fill)' }], 320);
    }
    return true;
  }
  function removeMark(item) {
    if ((pending || cursor || transient) && (item === active || area?.parts.includes(item.key))) {
      return say('Finish or discard the draft or cancel the request first.');
    }
    const remove = () => {
      for (let i = items.length - 1; i >= 0; i--) if (items[i].mark === item) items.splice(i, 1);
      item.pin.remove();
      marks.delete(item.key);
      for (const member of marks.values()) if (member.group?.includes(item)) member.group = member.group.filter(other => other !== item);
      if (!savedCount()) nextNumber = 1;
      if (area?.parts.includes(item.key) && area.parts.length > 1) {
        const parts = area.parts.filter(p => p !== item.key);
        chooseAreas(parts, item === active ? parts.at(-1) : area.active);
      } else if (item === active) clear();
      list();
      schedule();
    };
    if (item.saved || items.some(n => n.mark === item) || item.unsaved || (active === item && note.value)) {
      confirmAction('Remove ' + item.name + '?', 'This removes the mark and its comments.', 'Remove mark', remove);
    } else remove();
  }
  let segments = [];
  const editNode = () => target || (individual && elementFocused() ? area.active : undefined);
  const patchAt = (draft,i) => target ? draft : draft.batch?.[i] || {};
  const focusedPatch = () => patchAt(history[cursor],area?.parts.indexOf(area.active));
  function combine(patch) {
    if (patch.batch) return patch;
    const next = {...focusedPatch(),...patch};
    for (const key of Object.keys(next)) if (next[key] === undefined) delete next[key];
    return target ? next : {batch:area.parts.map((key,i)=>key === area.active ? next : patchAt(history[cursor],i))};
  }
  function textParts(node) {
    if (!(node instanceof HTMLElement) || node.isContentEditable || node.closest('textarea,select,option,script,style,[role="textbox"]')) return [];
    return [...node.childNodes].filter(n=>n.nodeType === Node.TEXT_NODE && n.data.trim() && n.length <= 1200)
      .slice(0,8).map(n=>({node:n,source:n.data,last:n.data}));
  }
  function updateCopy(owner,copy = {}) {
    for (const [i, part] of (marks.get(owner)?.segments || []).entries()) {
      if (part.node.parentNode !== owner || part.node.data !== part.last) continue;
      const next = copy[i] ?? part.source;
      if (part.last !== next) part.node.data = part.last = next;
    }
  }
  const rect = node => node.getBoundingClientRect();
  function resetPosition(node) {
    node.style.removeProperty('left');
    node.style.removeProperty('top');
    node.classList.remove('placed');
  }
  function move(node, x, y) {
    const { width, height } = rect(node);
    if (!width || !height) return;
    node.classList.add('placed');
    node.style.left = Math.max(6, Math.min(workspace.innerWidth - width - 6, x)) + 'px';
    node.style.top = Math.max(6, Math.min(workspace.innerHeight - height - 6, y)) + 'px';
  }
  function keepVisible(node) {
    if (node.classList.contains('placed')) move(node, rect(node).left, rect(node).top);
  }
  function draggable(node, handle) {
    let start, moved;
    handle.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      moved = false;
      start = { id: e.pointerId, x: e.clientX, y: e.clientY, box: rect(node) };
      handle.setPointerCapture(e.pointerId);
    };
    handle.onpointermove = e => {
      if (start?.id !== e.pointerId) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      move(node, start.box.left + dx, start.box.top + dy);
    };
    handle.onlostpointercapture = () => {
      start = undefined;
      if (moved && node !== launcher) fitPanel();
    };
    handle.addEventListener('click', e => {
      if (moved && e.detail) e.stopImmediatePropagation();
      moved = false;
    }, true);
    new ResizeObserver(() => keepVisible(node)).observe(node);
  }
  const narrow = () => workspace.innerWidth <= 740;
  const defaults = {width:432,sheet:62};
  const preferred = preferences.panel ?? {...defaults};
  const maxWidth = () => Math.min(640,workspace.innerWidth-364);
  let fixedSide, sheetRoom;
  function dockPanel(left) {
    sheetRoom = undefined;
    if (!narrow()) fixedSide = left;
    place(left);
  }
  function sideFor(r) {
    if (canvas && current !== 'desktop') return fixedSide ?? narrow();
    if (narrow()) {
      // Size once at selection time so dragging a property cannot move the controls.
      sheetRoom = Math.max(r.top,workspace.innerHeight-r.bottom) - 32;
      return r.top + r.height / 2 < workspace.innerHeight / 2;
    }
    sheetRoom = undefined;
    return fixedSide ?? (r.right > workspace.innerWidth - Math.min(preferred.width,maxWidth()) - 24 &&
      r.left + r.width / 2 > workspace.innerWidth / 2);
  }
  function persistSize() {
    void window.polishUpControl(['panel', preferred.width, preferred.sheet].join(':'));
  }
  function fitPanel() {
    const mobile = narrow();
    const width = mobile ? workspace.innerWidth : Math.min(maxWidth(),preferred.width);
    const visible = !panel.hidden && !host.classList.contains('collapsed');
    const sidebar = !mobile && visible;
    const reserved = sidebar ? width : 0;
    const usable = workspace.innerWidth-reserved;
    // Center the tools in the remaining canvas without changing the page viewport.
    dock.style.setProperty('--center', (usable/2 + (panel.classList.contains('left') ? reserved : 0)) + 'px');
    dock.style.maxWidth = Math.max(0,usable-16)+'px';
    dock.classList.toggle('condensed',usable < 620);
    dock.classList.toggle('icons',usable < 450);
    const limit = mobile ? Math.max(96,workspace.innerHeight-rect(dock).height-40) : workspace.innerHeight;
    const available = sheetRoom == null ? limit : Math.max(Math.min(250,workspace.innerHeight*0.45),sheetRoom-rect(dock).height);
    const sheetHeight = Math.min(limit,available,workspace.innerHeight*preferred.sheet/100);
    panel.classList.toggle('short',mobile && sheetHeight < 260);
    dock.style.setProperty('--sheet-gap',mobile && !panel.hidden ? sheetHeight+20+'px' : '8px');
    if (mobile) dock.classList.toggle('top',!panel.hidden && !panel.classList.contains('low'));
    panel.style.width = width+'px';
    panel.style.maxHeight = limit+'px';
    panel.style.minHeight = (mobile ? 0 : Math.min(limit,280))+'px';
    panel.style.height = (mobile ? sheetHeight : limit)+'px';
    if (canvas) {
      const scaled = current !== 'desktop';
      const topSheet = mobile && visible && !panel.classList.contains('low');
      const sheet = mobile && visible ? sheetHeight : 0;
      const tools = host.classList.contains('collapsed') ? 0 : rect(dock).height + 24;
      const room = Math.max(60,workspace.innerHeight-sheet-tools);
      const scale = scaled ? Math.min(1,Math.max(1,usable-24)/innerWidth,(room-24)/innerHeight) : 1;
      const x = scaled ? (usable-innerWidth*scale)/2 + (panel.classList.contains('left') ? reserved : 0) : 0;
      const y = scaled ? (room-innerHeight*scale)/2 + (topSheet ? sheet+tools : 0) : 0;
      canvas.style.transform = scaled ? 'translate('+x+'px,'+y+'px) scale('+scale+')' : 'none';
      const label = innerWidth+' \u00d7 '+innerHeight+(scale < 1 ? ' / '+Math.round(scale*100)+'%' : '');
      const sizeText = usable < 400 ? innerWidth+' \u00d7 '+innerHeight : label;
      if (viewport.textContent !== sizeText) viewport.textContent = sizeText;
      canvas.style.boxShadow = scaled ? '0 2px 16px #10121c1a' : 'none';
      Object.assign(shield.style,scaled ? {left:x+'px',top:y+'px',width:innerWidth*scale+'px',height:innerHeight*scale+'px'} :
        {left:'0',top:'0',width:'',height:''});
      schedule();
    }
    keepVisible(dock);
    if (mobile && !panel.hidden && dock.classList.contains('placed')) {
      const b = rect(panel), d = rect(dock);
      if (b.bottom > d.top-8 && b.top < d.bottom+8) resetPosition(dock);
    }
    if (sidebar && dock.classList.contains('placed')) {
      const b = rect(dock);
      const start = panel.classList.contains('left') ? reserved : 0;
      move(dock,Math.max(start+6,Math.min(start+usable-b.width-6,b.left)),b.top);
    }
  }
  const compactPanel = workspace.matchMedia('(max-width: 740px)');
  compactPanel.onchange = () => {
    place(target ? sideFor(rect(target)) : fixedSide ?? false);
  };
  const handles = group(ui, 'resize-handles');
  function alignHandles() {
    handles.hidden = panel.hidden;
    if (panel.hidden) return;
    const b = rect(panel);
    Object.assign(handles.style, { left:b.x+'px', top:b.y+'px', width:b.width+'px', height:b.height+'px' });
    handles.classList.toggle('left', panel.classList.contains('left'));
    handles.classList.toggle('low', panel.classList.contains('low'));
    for (const grip of handles.children) {
      const width = grip.className === 'width';
      grip.setAttribute('aria-valuemin',width ? 320 : 0);
      grip.setAttribute('aria-valuemax',width ? maxWidth() : workspace.innerHeight);
      grip.setAttribute('aria-valuenow',Math.round(width ? b.width : b.height));
    }
  }
  for (const axis of ['width','height']) {
    const grip = make(handles, 'div', { className: axis, tabIndex: 0 });
    grip.setAttribute('role', 'separator');
    grip.setAttribute('aria-label', 'Resize ' + axis);
    grip.setAttribute('aria-orientation', axis === 'width' ? 'vertical' : 'horizontal');
    let origin;
    function resizeFrom(b,dx,dy) {
      const left = panel.classList.contains('left');
      const up = narrow() && panel.classList.contains('low');
      if (axis === 'width') {
        preferred.width = Math.round(Math.max(320, Math.min(maxWidth(), b.width + (left ? dx : -dx))));
      } else {
        sheetRoom = undefined;
        preferred.sheet = Math.max(25,Math.min(85,Math.round(100 * (b.height + (up ? -dy : dy)) / workspace.innerHeight)));
      }
      fitPanel();
      alignHandles();
    }
    grip.onpointerdown = e => {
      if (!e.isPrimary || e.button) return;
      origin = { box:rect(panel), x:e.clientX, y:e.clientY };
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointermove = e => {
      if (origin && grip.hasPointerCapture(e.pointerId)) resizeFrom(origin.box,e.clientX-origin.x,e.clientY-origin.y);
    };
    grip.onlostpointercapture = () => { origin = undefined; persistSize(); };
    grip.onkeydown = e => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      resizeFrom(rect(panel), e.key === 'ArrowRight' ? 16 : e.key === 'ArrowLeft' ? -16 : 0,
        e.key === 'ArrowDown' ? 16 : e.key === 'ArrowUp' ? -16 : 0);
      persistSize();
    };
  }
  new ResizeObserver(alignHandles).observe(panel);
  new ResizeObserver(fitPanel).observe(dock);
  new MutationObserver(alignHandles).observe(panel, { attributes:true, attributeFilter:['hidden','class','style'] });
  workspace.addEventListener('resize', () => {
    if (sheetRoom != null && narrow() && !panel.hidden && (target || area)) {
      place(sideFor(target ? rect(target) : boundsOf(area.active)));
    } else fitPanel();
  },{signal:life.signal});
  fitPanel();
  draggable(dock, brand);
  draggable(launcher, launcher);
  workspace.addEventListener('resize', () => [dock, launcher].forEach(keepVisible),{signal:life.signal});
  const round = n => Math.round(n * 10) / 10;
  const dims = r => round(r.width) + ' × ' + round(r.height);
  const selected = () => target || area;
  const landmark = () => active?.key?.parentElement?.closest('main,article,section,header,footer,nav,aside,[role="region"]');
  const valid = node => node instanceof HTMLElement && node !== host && document.body.contains(node) &&
    node !== document.body && node.getClientRects().length && rect(node).width && rect(node).height;
  function describe(node, depth = 6) {
    const names = [];
    for (; node && node !== document.body && names.length < depth; node = node.parentElement) {
      let n = 1;
      for (let el = node.previousElementSibling; el; el = el.previousElementSibling) {
        if (el.localName === node.localName) n++;
      }
      names.unshift(node.localName + ':nth-of-type(' + n + ')');
    }
    return names.join(' > ');
  }
  // Only search the document at handoff, never on every marker refresh.
  function scopedPath(node) {
    const path = describe(node);
    if (!/^[a-z0-9(): >-]+$/.test(path) || document.querySelectorAll(path).length < 2) return path;
    const longer = describe(node,16);
    // A short suffix can also occur inside a nested component.
    if (longer.split(' > ').length < 16) return 'body:nth-of-type(1) > '+longer;
    return longer;
  }
  let messageTimer, captionTimer, captionKey;
  function say(text, duration = mode ? 0 : 4200, tone = '') {
    clearTimeout(messageTimer);
    if (text && duration) messageTimer = setTimeout(()=>{ message.hidden = true; },duration);
    message.dataset.tone = tone;
    message.textContent = text;
    message.hidden = !text;
  }
  function switchPane(name) {
    dismissChoices?.();
    if (name === 'Edit') {
      if (area && !elementFocused() && elements().length) focusPart(area.lastEdited || elements()[0]);
      name = editPane;
    }
    const manual = name !== 'Comments' && name !== 'Agent';
    if (manual && elementFocused() && !individual) name = 'Layout';
    if (currentPane && currentPane !== name) paneScroll.set(currentPane,panel.scrollTop);
    if (manual) editPane = name;
    scopes.hidden = !manual || !elementFocused() || elements().length < 2;
    controls.hidden = editTools.hidden = !manual;
    for (const el of editors) el.setAttribute('aria-pressed', String(el.textContent === name));
    agent.hidden = name !== 'Agent';
    if (agent.hidden) critiqueDetails.open = false;
    if (!agent.hidden) refreshNotes();
    refreshWording();
    layout.hidden = name !== 'Layout';
    paint.hidden = name !== 'Style';
    typography.hidden = name !== 'Text';
    notes.hidden = name !== 'Comments';
    for (const el of choices) el.setAttribute('aria-pressed', String(el.textContent === (manual ? 'Edit' : name)));
    if (currentPane !== name) panel.scrollTop = paneScroll.get(name) || 0;
    currentPane = name;
    schedule();
  }
  function place(left) {
    panel.classList.toggle('left', left);
    panel.classList.toggle('low', narrow() && left);
    dock.classList.remove('top');
    fitPanel();
    alignHandles();
    schedule();
  }
  function setText(node,value) {
    if (node.textContent !== value) node.textContent = value;
  }
  function outline(r, label) {
    if (!r || mode) box.classList.remove('editable');
    box.hidden = !r;
    if (!r) {
      caption.hidden = true;
      captionKey = undefined;
      return;
    }
    const key = label + Math.round(r.width)+'x'+Math.round(r.height);
    if (mode || captionKey !== key) {
      clearTimeout(captionTimer);
      captionKey = mode ? undefined : key;
      caption.hidden = false;
      if (!mode) captionTimer = setTimeout(()=>{ caption.hidden = true; },1600);
    }
    const dimensions = Math.round(r.width)+' × '+Math.round(r.height);
    r = screenRect(r);
    Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    if (caption.hidden) return;
    setText(caption,label+' '+dimensions);
    const threshold = dock.classList.contains('top') ? rect(dock).bottom + 30 : 30;
    caption.style.top = Math.max(3, Math.min(workspace.innerHeight - 28, r.top > threshold ? r.top - 29 : r.bottom + 3)) + 'px';
    caption.style.left = Math.max(3, Math.min(workspace.innerWidth - caption.offsetWidth - 3, r.left)) + 'px';
  }

  // Measure actual space between adjacent boxes across the area midpoint.
  function spacingSources(a, b, vertical, distance) {
    const owner = a.parentElement;
    const style = getComputedStyle(owner);
    const sides = [getComputedStyle(a), getComputedStyle(b)];
    if (a.nextElementSibling !== b || !/grid|flex/.test(style.display) ||
        style.writingMode !== 'horizontal-tb' || style.direction !== 'ltr' ||
        [style,...sides].some(s => s.transform !== 'none' || s.translate !== 'none' || s.scale !== 'none' || s.rotate !== 'none' ||
          ['absolute','fixed','sticky'].includes(s.position))) return;
    const flex = style.display.includes('flex');
    if (flex && (style.flexWrap !== 'nowrap' || style.flexDirection !== (vertical ? 'column' : 'row'))) return;
    const distribution = vertical && !flex ? style.alignContent : style.justifyContent;
    if (!['normal','start','flex-start'].includes(distribution)) return;
    const gap = vertical ? style.rowGap : style.columnGap;
    const margins = vertical ? [sides[0].marginBottom,sides[1].marginTop] : [sides[0].marginRight,sides[1].marginLeft];
    if (![gap,...margins].every(v => v.endsWith('px') && parseFloat(v) >= 0)) return;
    const margin = margins.reduce((sum,v) => sum + parseFloat(v),0);
    if (Math.abs(parseFloat(gap) + margin - distance) > 0.25) return;
    return { owner, label: gap + ' gap' + (margin ? ' + ' + round(margin) + 'px margin' : '') };
  }
  function neighbors(r) {
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const hit = hitAt(x, y);
    if (!hit || hit.children.length > 300) return;
    const nodes = [...hit.children].filter(valid).map(el => ({ el, b: rect(el) }));
    for (const [axis, cross, start, end, low, high, name] of [
      [y, x, 'top', 'bottom', 'left', 'right', 'vertical'],
      [x, y, 'left', 'right', 'top', 'bottom', 'horizontal'],
    ]) {
      const line = nodes.filter(({ b }) => b[low] <= cross && b[high] >= cross);
      const before = line.filter(({ b }) => b[end] <= axis).sort((a, b) => b.b[end] - a.b[end])[0];
      const after = line.filter(({ b }) => b[start] >= axis).sort((a, b) => a.b[start] - b.b[start])[0];
      if (before && after) return {
        source: spacingSources(before.el, after.el, name === 'vertical', after.b[start] - before.b[end]),
        text: round(after.b[start] - before.b[end]) + 'px ' + name + ' space',
        anchors: [before, after].map(({ el }) => ({ el, path: describe(el) })),
      };
    }
  }
  function detach() {
    for (const el of partsNow()) if (el instanceof HTMLElement) {
      updateCopy(el);
      el.removeAttribute(marker);
    }
    sheet.replaceSync('');
    // Frameworks may clone a marked node during a remount.
    for (const clone of document.querySelectorAll('[' + marker + ']')) clone.removeAttribute(marker);
    if (document.adoptedStyleSheets.includes(sheet)) {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s => s !== sheet);
    }
  }
  function discard() {
    resetAgent();
    detach();
    baseline = undefined;
    history = [{}];
    cursor = 0;
    original = false;
    transient = undefined;
    preview.hidden = true;
    if ((target && valid(target)) || elementFocused()) buildControls();
    sync();
    schedule();
  }
  function clear(reason = '') {
    dismissChoices?.();
    ui.querySelector('#color-picker[open]')?.close();
    if (inline.open) inline.close();
    if (optionsDialog.open) optionsDialog.close();
    if (reviewDialog.open) reviewDialog.close();
    shared.clear();
    include.open = false;
    setReference();
    brief.value = '';
    typeLock.checked = wordingLock.checked = colorLock.checked = spacingLock.checked = false;
    detach();
    sheetRoom = undefined;
    target = area = hover = drag = mode = redrawing = undefined;
    spacing.replaceChildren();
    spacing.hidden = true;
    regions.replaceChildren();
    regions.hidden = true;
    activate(undefined);
    for (const [key,item] of marks) {
      if (!item.saved) marks.delete(key);
    }
    individual = adding = false;
    corner = lastBox = undefined;
    picker.showValue(preferredMode);
    segments = [];
    panel.inert = false;
    shield.hidden = panel.hidden = true;
    heading.textContent = items.length ? 'Saved comments' : 'Inspector';
    trail.textContent = meta.textContent = hint.textContent = '';
    layout.replaceChildren();
    typography.replaceChildren();
    paint.replaceChildren();
    paneScroll.clear();
    currentPane = undefined;
    tabs.hidden = nav.hidden = true;
    switchPane('Comments');
    outline(null);
    say(reason);
    discard();
  }
  const elements = () => area?.parts.filter(node => node instanceof HTMLElement) || [];
  const elementFocused = () => area?.active instanceof HTMLElement;
  const canPropose = props => Object.keys(props).every(key =>
    (!String(props[key]).includes('.') || /^\d+\.\d{1,2}px$/.test(props[key])) &&
    (corners.includes(key) || /^(padding-(top|right|bottom|left)|(row|column)-gap|font-size|font-weight|line-height|text-align|color|background-color|border-(top|right|bottom|left)-color)$/.test(key)));
  function sync() {
    const hasDraft = Object.keys(history[cursor]).length > 0;
    const editableCount = elements().length;
    const busy = history.length > 1 || !!transient;
    preview.hidden = !busy;
    nav.hidden = !selected();
    parent.hidden = section.hidden = !active?.element;
    parent.disabled = busy || !valid(active?.key?.parentElement);
    section.disabled = busy || !landmark();
    const blocked = hasDraft || !!transient || !!pending || resizing;
    clearSelection.disabled = blocked;
    pick.disabled = picker.disabled = addArea.disabled = !!transient || !!pending || resizing || original ||
      (!!cursor && partsNow().length >= 5);
    spacing.inert = blocked;
    parent.disabled ||= blocked;
    section.disabled ||= blocked;
    context.hidden = selectionActions.hidden = !selected();
    pinCurrent.disabled = !selected() || (partsNow().length === 1 && !!active?.saved);
    asArea.hidden = !lastBox || !!mode;
    asArea.disabled = blocked;
    pick.setAttribute('aria-pressed', String(!!mode));
    selectionBar.hidden = !mode || !(adding || mode === 'area' || lastBox);
    pick.setAttribute('aria-label',mode ? 'Cancel selection' : 'Select');
    const pickLabel = mode ? 'Cancel' : 'Select';
    pick.dataset.tip = mode ? 'Cancel selection' : preferredMode === 'area' ? 'Mark an area' : hints.Select;
    if (pick.lastElementChild.textContent !== pickLabel) pick.lastElementChild.textContent = pickLabel;
    point.hidden = mode !== 'area';
    finishAdding.hidden = !adding;
    useBox.hidden = !lastBox;
    tally.textContent = adding ? partsNow().length+' of 5 selected' : '';

    selectInside.hidden = !area || editableCount > 0 || blocked;
    lockWarning.hidden = !!pending || !area || ![typeLock,wordingLock,colorLock,spacingLock].some(input=>input.checked);
    showChanges(hasDraft);
    selectionHint.hidden = !area || active?.element || !elements().length || !!pending;
    selectionHint.textContent = 'Edit returns to the last element. Open Targets to choose another.';
    checkResult.disabled = !!pending || !!mode || !!transient;
    const frozen = browsing || !!pending;
    undo.disabled = frozen || !cursor;
    redo.disabled = frozen || cursor === history.length - 1;
    discardButton.disabled = !!pending;
    controls.inert = frozen || original;
    locks.inert = browsing;
    tab.Edit.disabled = frozen;
    addReference.disabled = browsing || !!pending;
    reviewDraft.hidden = !hasDraft || !!pending || browsing;
    updateConnection();
    reviewDraft.disabled = original || !!transient;
    compare.disabled = !!pending || (!hasDraft && !browsing);
    const propose = !!target && canPropose(transient || history[cursor]);
    targetsToggle.hidden = !area;
    if (area) {
      const label = 'Targets ('+area.parts.length+'/5)';
      if (targetsToggle.textContent !== label) targetsToggle.textContent = label;
      if (area.invalid) regions.hidden = false;
      targetsToggle.setAttribute('aria-expanded',String(!regions.hidden));
    } else regions.hidden = true;
    addArea.hidden = partsNow().length >= 5;
    for (const item of regions.querySelectorAll('button')) {
      item.disabled = !!transient || !!pending || original;
      if (item.dataset.id) item.setAttribute('aria-pressed', String(area.parts[Number(item.dataset.id)] === active?.key));
    }
    tab.Edit.hidden = !!area && !editableCount;
    for (const el of tasks.querySelectorAll(':scope > :not(:first-child)')) el.hidden = el.disabled = !propose;
    refreshWording();
    critiqueDetails.hidden = !selected() || !!pending || !!transient || original;
    inspectOperation.hidden = !propose;
    if (critiqueDetails.hidden || agent.hidden) critiqueDetails.open = false;
    showFeedbackDetails();
    scopes.hidden = !elementFocused() || controls.hidden || editableCount < 2;
    allScope.setAttribute('aria-pressed',String(!individual));
    oneScope.setAttribute('aria-pressed',String(individual));
    if (editableCount > 1) allScope.textContent = 'All '+editableCount+' elements';
    if (elementFocused()) oneScope.textContent = elementName(area.active)+' '+(area.parts.indexOf(area.active)+1)+' only';
    scopes.inert = !!pending || !!transient || original;
    guardTitle.hidden = addReference.hidden = locks.hidden = !!area || !!pending;
    include.hidden = !noteOptions.childElementCount;
    referencePreview.hidden = !!area || !reference;
    copyFeedback.hidden = !connected || !!pending;
    taskTitle.hidden = tasks.hidden = help.hidden = !!pending;
    tasks.inert = original || browsing || !!area?.invalid;
    reviewChanges.hidden = !selected() || !!pending || !!hasDraft;
    reviewChanges.disabled = original || !!transient || !!area?.invalid;
    const reviewLabel = connected ? 'Review code changes' : 'Review changes';
    for (const control of [reviewDraft,reviewChanges]) {
      if (control.getAttribute('aria-label') !== reviewLabel) icon(control,'apply',reviewLabel);
    }
    brief.hidden = !!pending && !brief.value.trim();
    viewportItem.disabled = viewport.disabled = resizing || !!pending || !!transient || !!mode;
    if (compare.getAttribute('aria-label') !== (original ? 'Preview' : 'Original')) icon(compare, 'compare', original ? 'Preview' : 'Original');
    compare.setAttribute('aria-pressed', String(original));
    cleanCompare.hidden = compare.disabled;
    cleanCompare.textContent = original ? 'Show preview' : 'Show original';
    noteHint.textContent = editing ? 'Editing a comment on ' + editing.mark.name : active ? 'Comment on ' + active.name :
      items.length ? 'Saved comments' : '';
    commentTitle.hidden = !selected() && !items.length && !editing;
    startHere.hidden = auditHere.hidden = !!selected();
    note.disabled = !!active && !active.saved && savedCount() >= 20;
    if (note.disabled) noteHint.textContent = 'Remove a saved mark to add another comment.';
    note.hidden = save.hidden = !selected() && !editing;
    const visible = noteScope(active);
    const included = visible.filter(item => item.checked).length;
    if (!items.length) exporting = false;
    exportToggle.hidden = !connected || !items.length;
    exportToggle.setAttribute('aria-pressed', String(exporting));
    queue.classList.toggle('choosing', !connected || exporting);
    sendComments.hidden = !connected || !selected() || !!pending || !!hasDraft || !items.some(item=>partsNow().includes(item.mark.key));
    sendComments.disabled = !!area?.invalid;
    copy.hidden = !visible.length || (connected && !exporting);
    copy.querySelector('span').textContent = 'Copy selected comments (' + included + ')';
    save.disabled = save.hidden || !note.value.trim();
    copy.disabled = !included;
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    positionMarks();
    if (route !== location.href) {
      wakeAgent?.('navigation');
      forgetResult();
      route = location.href;
      clear('Page changed. Select again.');
      return;
    }
    if (mode) return;
    if (area) {
      const lost = area.parts.filter((key,i)=>key instanceof HTMLElement &&
        (stale(key) || (cursor && key.getAttribute(marker) !== String(i))));
      if (lost.length) {
        const rest = area.parts.filter(key=>!lost.includes(key));
        if (!rest.length) return clear('Selection changed. Select again.');
        chooseAreas(rest,rest.includes(area.active) ? area.active : rest.at(-1));
        return say('The page replaced '+lost.length+(lost.length === 1 ? ' target.' : ' targets.')+' Check the remaining selection.',6000);
      }
      if (cursor && document.querySelectorAll('['+marker+']').length !== elements().length)
        return clear('Duplicate preview targets. Select again.');
      const invalid = area.parts.filter(p=>!(p instanceof HTMLElement) && stale(p));
      const state = invalid.map(p=>area.parts.indexOf(p)).join(',');
      if (state !== (area.invalid || '')) {
        area.invalid = state;
        if (pending) resetAgent('Selection moved. Check the marked areas.');
        regions.replaceChildren();
        showRegions();
        sync();
      }
      if (invalid.includes(area.active)) {
        outline(null);
        meta.textContent = 'Area moved';
        return;
      }
    }
    if (!selected()) return;
    if (target && segments.some(part => part.node.parentNode !== target || part.node.data !== part.last)) {
      return clear('Page text changed. Select again.');
    }
    if (target && (stale(target) || (history.length > 1 &&
        (!target.hasAttribute(marker) || document.querySelectorAll('[' + marker + ']').length !== 1)))) {
      clear('Selection changed. Select again.');
      return;
    }
    const r = target ? rect(target) : boundsOf(area.active);
    outline(r, (area ? (area.parts.indexOf(area.active)+1)+'. ' : '') + active.name + ' ·');
    box.classList.toggle('editable', !!editNode() && !mode && !panel.hidden && !controls.hidden && !typography.hidden &&
      segments.length > 0 && !original && !pending && !host.classList.contains('collapsed'));
    setText(meta,(area ? (area.parts.indexOf(area.active)+1)+' of '+area.parts.length+' / ' : '')+
      Math.round(r.width)+' × '+Math.round(r.height)+' px');
    setText(measureInfo,dims(r)+' px');
    setText(trail,active.path?.split(' > ').map(p=>p.split(':')[0]).join(' › ') || 'Area');
    if (target) {
      const styles = getComputedStyle(target);
      const changed = Object.entries(transient || history[cursor]).filter(([key]) => key !== 'copy');
      const mismatch = !original && changed.some(([key, val]) => {
        const value = styles.getPropertyValue(key);
        return !matchesStyle(key,value,val);
      });
      setText(hint,mismatch ? 'The page overrides part of this preview.' : '');
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  function navigateTo(node) {
    if (!valid(node)) return;

    if (area) {
      if (area.parts.includes(node)) return say('Already selected.');
      return chooseAreas(area.parts.map(key => key === area.active ? node : key), node);
    }
    choose(node);
  }
  function choose(node, region) {
    if (node && !valid(node)) return;
    const keys = node ? [node] : region.parts;
    if (keys.some(key=>marks.get(key)?.saved && outdated(marks.get(key)))) {
      if (mode) cancelPicking();
      return say('A saved mark changed. Check its comments and remove the old mark before selecting again.');
    }
    const keep = selected() && keys.some(key=>partsNow().includes(key));
    const previous = partsNow();
    const previousFocus = active?.element ? active.key : area?.lastEdited;
    const retain = keep && baseline && history.length > 1;
    const savedHistory = history, at = cursor, before = baseline;
    const wasSingle = !!target;
    const scroll = keep ? panel.scrollTop : 0;
    const savedBrief = keep ? brief.value : '';
    const checked = keep ? [...shared].filter(n=>keys.includes(n.mark.key)) : [];
    const pane = !keep ? null : !agent.hidden ? 'Agent' : !notes.hidden ? 'Comments' :
      (node || region.active) instanceof HTMLElement ? 'Edit' : 'Comments';
    const guards = [typeLock,wordingLock,colorLock,spacingLock];
    const preserved = guards.map(input=>keep && input.checked);
    const styleReference = keep && reference;
    clear();
    target = node;
    area = region;
    for (const key of keys) remember(key).segments = textParts(key);
    individual = !!area;
    if (retain) {
      const indexes = keys.map(key=>previous.indexOf(key));
      baseline = {...before, values:indexes.map((i,n)=>i < 0 ? intentStyles(keys[n]) : before.values[i])};
      history = [{}];
      for (const [step,draft] of savedHistory.entries()) {
        if (!step) continue;
        const patches = indexes.map(i=>i < 0 ? {} : wasSingle ? draft : draft.batch?.[i] || {});
        const next = patches.some(p=>Object.keys(p).length) ? asDraft(patches) : {};
        if (JSON.stringify(next) !== JSON.stringify(history.at(-1))) history.push(next);
        if (step <= at) cursor = history.length-1;
      }
      if (history.length === 1) baseline = undefined;
    }
    brief.value = savedBrief;
    for (const item of checked) shared.add(item);
    guards.forEach((input,i)=>input.checked=!!preserved[i]);
    if (styleReference && node) setReference(styleReference);
    else if (styleReference) say('The style reference was removed. References apply to one element.');
    context.open = false;
    path = target ? describe(target) : area.label;
    const count = elements().length, boxes = keys.length-count;
    heading.textContent = target ? instanceName(target) : keys.length === 1 ? 'Area' :
      [count && count+' element'+(count===1?'':'s'),boxes && boxes+' area'+(boxes===1?'':'s')].filter(Boolean).join(' + ');
    hint.textContent = '';
    tabs.hidden = false;
    if (area) {
      area.lastEdited = keys.includes(previousFocus) ? previousFocus : undefined;
      showRegions();
      if (area.parts.length === 1 && area.active.gap?.text) {
        spacing.hidden = false;
        make(spacing,'small',{textContent:area.active.gap.text});
      }
      const source = area.parts.length === 1 && area.active.gap?.source;
      if (source) {
        make(spacing,'small',{ textContent:source.label });
        action(spacing,'Inspect container',() => {
          if (neighbors(area.rect)?.source?.owner === source.owner) choose(source.owner);
          else say('Spacing changed. Select again.');
        },'Parent');
      }
    }
    activate(marks.get(currentKey()));
    if (history.length > 1) render();
    switchPane(pane || (node ? 'Layout' : 'Comments'));
    panel.hidden = false;
    const r = target ? rect(target) : boundsOf(area.active);
    place(sideFor(r));
    buildControls();
    sync();
    refresh();
    panel.scrollTop = scroll;
    choices.find(el=>!el.hidden && el.getAttribute('aria-pressed')==='true')?.focus({preventScroll:true});
  }

  function render(subset) {
    if (partsNow().some(node=>node instanceof HTMLElement && stale(node))) {
      handoff = undefined;
      return clear('Selection changed. Select again.');
    }
    const props = original ? {} : subset || transient || history[cursor];
    const nodes = partsNow();
    if (!baseline && Object.keys(props).length)
      baseline = { width:innerWidth, height:innerHeight, values:nodes.map(intentStyles) };

    if (!sheet.cssRules.length) sheet.replaceSync(nodes.map((_,i) => '[' + marker + '="' + i + '"] {}').join(' '));
    nodes.forEach((node,i) => {
      if (!(node instanceof HTMLElement)) return;
      if (node.getAttribute(marker) !== String(i)) node.setAttribute(marker,String(i));
      const style = sheet.cssRules[i].style;
      style.cssText = '';
      const patch = patchAt(props,i);
      updateCopy(node,patch.copy);
      for (const [key,val] of Object.entries(patch)) if (key !== 'copy') style.setProperty(key,val,'important');
    });
    if (!document.adoptedStyleSheets.includes(sheet)) document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    sync();
    schedule();
  }
  function restore(i) {
    resetAgent();
    cursor = i;
    original = false;
    transient = undefined;
    render();
    buildControls();
  }
  function edit(key, val, commit) {
    resetAgent();
    transient = combine({[key]:val});
    if (commit) {
      if (focusedPatch()[key] !== val) {
        history.splice(cursor + 1, history.length, transient);
        cursor++;
      }
      transient = undefined;
    }
    render();
    if (commit) requestRefresh();
  }
  const byte = n => Math.round(n).toString(16).padStart(2, '0');
  const alphaHex = n => Math.round(n * 255) === 255 ? '' : byte(255 * n);

  function paintKeys(styles) {
    const keys = ['color', 'background-color'];
    for (const side of ['top', 'right', 'bottom', 'left']) {
      const prop = 'border-' + side;
      if (parseFloat(styles.getPropertyValue(prop + '-width')) > 0) keys.push(prop + '-color');
    }
    return keys;
  }

  function parseColorLiteral(text) {
    const value = text.trim().toLowerCase();
    if (/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/.test(value)) {
      const hex = value.length <= 5 ? value.replace(/[\da-f]/g, '$&$&') : value;
      return hex.replace(/^(#.{6})ff$/, '$1');
    }
    const parts = value.length <= 96 && /^(rgb|rgba|hsl|hsla|oklch)\(([\d.,% /+-]+)\)$/.exec(value);
    if (!parts || !CSS.supports('color', value)) return null;
    const [a, b, c, opacity = '1'] = parts[2].trim().split(/[ ,/]+/);
    const scale = (s, max) => s.endsWith('%') ? parseFloat(s) * max / 100 : Number(s);
    const alpha = scale(opacity, 1);
    if (!(alpha >= 0 && alpha <= 1)) return null;
    if (parts[1].startsWith('rgb')) {
      const rgb = [a, b, c].map(v => scale(v, 255));
      return rgb.every(n => n >= 0 && n <= 255) ? '#' + rgb.map(byte).join('') + alphaHex(alpha) : null;
    }
    if (parts[1].startsWith('hsl')) {
      if (Math.abs(Number(a)) > 360 || [b, c].some(v => !v.endsWith('%') || parseFloat(v) < 0 || parseFloat(v) > 100)) return null;
    } else if (scale(a, 1) < 0 || scale(a, 1) > 1 || scale(b, 0.4) < 0 || Math.abs(Number(c)) > 360) return null;
    // Relative color keeps out-of-gamut channels intact until we can reject them.
    const probe = make(ui, 'span', { hidden: true });
    try {
      probe.style.color = 'color(from ' + value + ' srgb r g b)';
      if (!probe.style.color) return null;
      const result = /^color\(srgb ([^/)]+)/.exec(getComputedStyle(probe).color);
      const channels = result?.[1].trim().split(/\s+/).map(Number);
      if (channels?.length !== 3 || channels.some(v => !Number.isFinite(v) || v < -0.000001 || v > 1.000001)) return null;
      return '#' + channels.map(n => byte(Math.max(0, Math.min(1, n)) * 255)).join('') + alphaHex(alpha);
    } finally { probe.remove(); }
  }

  async function textContrast(node) {
    if (!node.isConnected || node.closest(':disabled,[inert],[hidden],[aria-disabled=true]')) return;
    if (!Array.from(node.childNodes).some(n=>n.nodeType === 3 && /\S/.test(n.data))) {
      return node.childElementCount ? {reason:'Select the text inside this element.'} : undefined;
    }
    const manual = {reason:'Check the rendered colors manually.'};
    const css = getComputedStyle(node);
    if (css.visibility !== 'visible' || css.textShadow !== 'none' ||
        (css.webkitTextFillColor && css.webkitTextFillColor !== css.color) ||
        (node.matches('button,input,select,textarea') && css.appearance !== 'none')) return manual;
    let bg, depth = 0;
    for (let el = node; el; el = el.parentElement) {
      const s = el === node ? css : getComputedStyle(el);
      if (++depth > 24 || s.opacity !== '1' || s.filter !== 'none' || s.mixBlendMode !== 'normal' ||
          (s.maskImage && s.maskImage !== 'none') || s.transform !== 'none' || (s.scale && s.scale !== 'none')) return manual;
      if (bg) continue;
      if (s.backgroundImage !== 'none' || s.backgroundClip === 'text' || s.boxShadow.includes('inset')) return manual;
      if (!/^rgba\(\d+, \d+, \d+, 0\)$/.test(s.backgroundColor)) bg = s.backgroundColor;
    }
    const opaque = color => /^rgb\(\d+, \d+, \d+\)$/.test(color) && parseColorLiteral(color);
    const fg = opaque(css.color), background = opaque(bg);
    if (!fg || !background) return manual;
    const ratio = await window.polishUpControl('contrast:'+fg+':'+background).catch(()=>null);
    if (!Number.isFinite(ratio) || ratio < 1 || ratio > 21) return manual;
    const size = parseFloat(css.fontSize);
    const minimum = size >= 24 || (size >= 56/3 && Number(css.fontWeight) >= 700) ? 3 : 4.5;
    const low = ratio < minimum;
    const display = low && Number(ratio.toFixed(2)) >= minimum ? '<'+minimum : ratio.toFixed(2);
    return {minimum,low,ratioText:display+':1'};
  }

  function pickColor(anchor,label,key,initial,show) {
    const node = editNode();
    const dialog = make(ui,'dialog',{id:'color-picker',className:'surface popover'});
    dialog.setAttribute('aria-label',label+' picker');
    make(dialog,'strong',{textContent:label+' color'});
    const plane = group(dialog,'color-plane');
    plane.tabIndex = 0;
    plane.setAttribute('role','group');
    plane.setAttribute('aria-label','Saturation and brightness. Use arrow keys or enter a color below.');
    const dot = make(plane,'span');
    const channel = (name,max) => {
      const input = make(dialog,'input',{type:'range',min:0,max});
      input.setAttribute('aria-label',name);
      input.oninput = ()=>chooseColor();
      return input;
    };
    const hue = channel('Hue',360), alpha = channel('Alpha',255);
    const fields = group(dialog,'color-entry','row');
    const original = button(fields,'',()=>load(initial));
    original.setAttribute('aria-label','Restore starting color');
    original.dataset.tip = 'Restore starting color';
    original.style.setProperty('--paint',initial);
    const value = make(fields,'input',{maxLength:96,spellcheck:false});
    value.setAttribute('aria-label','HEX, RGB, HSL or OKLCH');
    const sample = make(fields,'span');
    sample.setAttribute('aria-label','Current color');
    const colors = new Set();
    const nearby = [node,node.parentElement,document.body];
    for (let el = document.body.firstElementChild; el && nearby.length < 15; el = el.nextElementSibling) nearby.push(el);
    for (const el of nearby) {
      if (!el || el === host) continue;
      const css = getComputedStyle(el);
      for (const v of [css.color,css.backgroundColor,css.borderTopColor]) {
        const hex = parseColorLiteral(v);
        if (hex?.length === 7) colors.add(hex);
      }
      if (colors.size >= 8) break;
    }
    if (colors.size) {
      make(dialog,'small',{textContent:'Page colors'});
      const samples = group(dialog,'page-colors','row');
      for (const color of [...colors].slice(0,8)) {
        const swatch = button(samples,'',()=>load(color));
        swatch.setAttribute('aria-label',color);
        swatch.style.background = color;
      }
    }
    const info = group(dialog,'color-contrast');
    info.setAttribute('role','status');
    info.setAttribute('aria-atomic','true');
    const checkText = key === 'color' || key === 'background-color';
    function contrastStatus(state,title,detail = '') {
      if (state === 'checking' && info.dataset.state === state) return;
      info.hidden = !title;
      info.dataset.state = state;
      info.replaceChildren();
      if (!title) return;
      make(info,'strong',{textContent:title});
      if (detail) make(info,'span',{textContent:detail});
    }
    const actions = group(dialog,'color-actions','row');
    button(actions,'Cancel',()=>finish(false));
    const done = button(actions,'Done',()=>finish(true),'primary');
    let saturation, brightness, hex, timer;
    function display(next) {
      hex = value.value = next;
      done.disabled = false;
      sample.style.setProperty('--paint',hex);
      plane.style.setProperty('--hue',hue.value);
      dot.style.left = 'clamp(8px,'+saturation*100+'%,100% - 8px)';
      dot.style.top = 'clamp(8px,'+(1-brightness)*100+'%,100% - 8px)';
      alpha.style.setProperty('--opaque',hex.slice(0,7));
      alpha.setAttribute('aria-valuetext',Math.round(+alpha.value/2.55)+'%');
      if (hex !== initial || transient) {
        show(hex);
        edit(key,hex,false);
      }
      clearTimeout(timer);
      value.removeAttribute('aria-invalid');
      contrastStatus('checking',checkText ? 'Checking contrast...' : '');
      if (checkText) timer = setTimeout(async()=>{
        const result = await textContrast(node);
        if (hex !== next || !dialog.open || done.disabled) return;
        if (!result) return contrastStatus('none','');
        if (result.reason) return contrastStatus('manual','Text contrast',result.reason);
        const {low,minimum,ratioText} = result;
        contrastStatus(low ? 'low' : 'pass','Text contrast',
          (low ? 'Below' : 'Meets')+' AA for '+(minimum === 3 ? 'large' : 'normal')+' text ('+minimum+':1)');
        make(info,'b',{textContent:ratioText});
      },160);
    }
    function load(next) {
      const [r,g,b] = [1,3,5].map(i=>parseInt(next.slice(i,i+2),16)/255);
      brightness = Math.max(r,g,b);
      const d = brightness-Math.min(r,g,b);
      saturation = brightness ? d/brightness : 0;
      hue.value = d ? (360+60*(brightness === r ? (g-b)/d : brightness === g ? 2+(b-r)/d : 4+(r-g)/d))%360 : 0;
      alpha.value = parseInt(next.slice(7) || 'ff',16);
      display(next);
    }
    function chooseColor() {
      const channel = offset=>{
        const k = (offset+Number(hue.value)/60)%6;
        return byte(255*brightness*(1-saturation*Math.max(0,Math.min(k,4-k,1))));
      };
      display('#'+[5,3,1].map(channel).join('')+alphaHex(+alpha.value/255));
    }
    const clamp = v=>Math.max(0,Math.min(1,v));
    plane.onpointerdown = e=>{
      if (!e.isPrimary || e.button) return;
      plane.setPointerCapture(e.pointerId);
      plane.onpointermove(e);
    };
    plane.onpointermove = e=>{
      if (!plane.hasPointerCapture(e.pointerId)) return;
      const b = rect(plane);
      saturation = clamp((e.clientX-b.x)/b.width);
      brightness = clamp(1-(e.clientY-b.y)/b.height);
      chooseColor();
    };
    plane.onkeydown = e=>{
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      const step = e.shiftKey ? 0.1 : 0.01;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') brightness = clamp(brightness+(e.key === 'ArrowUp' ? step : -step));
      else saturation = clamp(saturation+(e.key === 'ArrowRight' ? step : -step));
      chooseColor();
    };
    value.oninput = ()=>{
      const parsed = parseColorLiteral(value.value);
      done.disabled = !parsed;
      if (!parsed) {
        clearTimeout(timer);
        value.setAttribute('aria-invalid','true');
        contrastStatus('low','Enter a valid sRGB color.');
      }
      else {
        const raw = value.value, caret = value.selectionStart;
        load(parsed);
        value.value = raw;
        value.setSelectionRange(caret,caret);
      }
    };
    value.onkeydown = e=>{ if (e.key === 'Enter') done.click(); };
    // Commit or restore before another control can edit the same color.
    // The browser queues the close event, so reserve it for cleanup.
    function finish(apply) {
      if (!dialog.open) return;
      clearTimeout(timer);
      dialog.close();
      if (node !== editNode() || !anchor.isConnected) return;
      if (apply && hex !== initial) edit(key,hex,true);
      else {
        show(initial);
        transient = undefined;
        render();
      }
    }
    dialog.onclose = ()=>dialog.remove();
    load(initial);
    popover(dialog,anchor,()=>finish(false));
  }

  function buildPaint(styles) {
    for (const key of paintKeys(styles)) {
      const label = key === 'color' ? 'Text' : key === 'background-color' ? 'Background' :
        key[7].toUpperCase() + key.split('-')[1].slice(1) + ' border';
      const originalValue = styles.getPropertyValue(key);
      const title = group(paint, '', 'row');
      make(title, 'strong', { textContent: label });
      make(title, 'small', { textContent: 'Opacity' });
      const row = group(paint, '', 'paint');
      const swatch = button(row,'',()=>pickColor(swatch,label,key,swatch.style.getPropertyValue('--paint'),show),'color-chip');
      const field = make(row, 'input', { type: 'text', maxLength: 96, spellcheck: false });
      const opacity = make(row, 'input', { type: 'number', min: 0, max: 100, step: 'any' });
      swatch.setAttribute('aria-label', label + ' swatch');
      field.setAttribute('aria-label', label + ' color');
      opacity.setAttribute('aria-label', label + ' opacity percent');
      withUnit(opacity,'%');
      scrub(null,opacity);
      const error = hide(make(paint, 'small'));
      error.setAttribute('role', 'alert');
      if (key === 'background-color' && styles.backgroundImage !== 'none') {
        make(paint, 'small', { textContent: 'This color sits beneath an image or gradient.' });
      }
      function show(hex) {
        field.defaultValue = field.value = hex ?? originalValue;
        field.removeAttribute('aria-invalid');
        error.hidden = !!hex;
        swatch.disabled = opacity.disabled = !hex;
        if (!hex) {
          error.textContent = 'Outside the supported colors. Enter an sRGB replacement.';
          return;
        }

        swatch.style.setProperty('--paint', hex);
        opacity.value = Math.round(parseInt(hex.slice(7) || 'ff', 16) * 1000 / 255) / 10;
      }
      show(parseColorLiteral(originalValue));
      field.onchange = () => {
        const hex = parseColorLiteral(field.value);
        if (!hex) {
          field.setAttribute('aria-invalid', 'true');
          error.textContent = 'Use an sRGB color in HEX, RGB, HSL or OKLCH.';
          error.hidden = false;
          return;
        }
        show(hex);
        edit(key, hex, true);
      };
      field.onkeydown = e => { if (e.key === 'Enter') field.blur(); };
      const change = commit => {
        if (!opacity.validity.valid || !Number.isFinite(opacity.valueAsNumber)) {
          if (commit) restore(cursor);
          return;
        }
        const hex = swatch.style.getPropertyValue('--paint').slice(0,7)+alphaHex(opacity.valueAsNumber/100);
        swatch.style.setProperty('--paint',hex);
        if (commit) show(hex);
        else field.value = hex;
        edit(key,hex,commit);
      };
      opacity.oninput = ()=>change(false);
      opacity.onchange = ()=>change(true);
    }
  }

  const corners = ['top-left','top-right','bottom-right','bottom-left'].map(c => 'border-' + c + '-radius');
  const edges = ['top','right','bottom','left'];
  const borders = edges.map(side => 'border-' + side + '-width');
  const padding = edges.map(side => 'padding-' + side);
  const readValues = (node,keys) => {
    const css = getComputedStyle(node);
    return keys.map(key => css.getPropertyValue(key));
  };
  const uniform = values => values.every(v => v === values[0]) ? values[0] : null;
  // A number field commits on blur, before the next click or Tab has landed.
  // Keep the destination mounted through that interaction.
  let pressingControl = false, refreshFields = false;
  controls.addEventListener('pointerdown', () => { pressingControl = true; }, true);
  function finishPress() {
    pressingControl = false;
    if (refreshFields) setTimeout(refreshProperties, 0);
  }
  for (const type of ['pointerup','pointercancel']) workspace.addEventListener(type,finishPress,{capture:true,signal:life.signal});
  function refreshProperties() {
    if (!refreshFields || pressingControl || transient || controls.querySelector('.choice[aria-expanded=true]') || (!target && !elementFocused())) return;
    const focused = ui.activeElement;
    // A delayed rebuild must not replace the next field after typing has begun.
    if ([...paint.querySelectorAll('input[type=text]')].some(field => field.value !== field.defaultValue)) return;
    if (controls.contains(focused) && focused.matches('input[type=number]') && focused.value !== focused.defaultValue) {
      focused.addEventListener('blur',requestRefresh,{once:true});
      return;
    }
    const label = controls.contains(focused) && focused.getAttribute('aria-label');
    const preset = focused?.closest('#radii button')?.textContent;
    const scroll = panel.scrollTop;
    buildControls();
    panel.scrollTop = scroll;
    if (preset) [...paint.querySelectorAll('#radii button')].find(b => b.textContent === preset)?.focus({preventScroll:true});
    if (label) controls.querySelector('[aria-label="' + CSS.escape(label) + '"]')?.focus({preventScroll:true});
  }
  function requestRefresh() {
    refreshFields = true;
    if (!pressingControl) setTimeout(refreshProperties,0);
  }
  function previewPatch(patch,commit = true) {
    if (commit) return commitPatch(patch);
    transient = combine(patch);
    render();
  }
  function commitPatch(patch) {
    resetAgent();
    const next = combine(patch);
    if (JSON.stringify(next) === JSON.stringify(history[cursor])) {
      transient = undefined;
      render();
      return;
    }
    if (patch.batch) {
      if (!area || area.parts.some(stale)) return say('Selection changed. Select again.');
      transient = next;
      render();
      const blocked = area.parts.some((node,i) => {
        if (!(node instanceof HTMLElement)) return false;
        const styles = getComputedStyle(node);
        return Object.entries(next.batch[i]).some(([key,value]) => {
          if (key === 'copy' || value === patchAt(history[cursor],i)[key]) return false;
          const actual = styles.getPropertyValue(key);
          return !matchesStyle(key,actual,value);
        });
      });
      if (blocked) {
        transient = undefined;
        if (cursor) render();
        else { detach(); sync(); schedule(); }
        requestRefresh();
        say('A target could not preview this value. The group was left unchanged.', 5000, 'error');
        return;
      }
    }
    history.splice(cursor + 1, history.length, next);
    cursor++;
    transient = undefined;
    render();
    requestRefresh();
  }

  function withUnit(input,unit) {
    const wrap = make(input.parentNode,'span',{className:'value-unit'});
    wrap.append(input);
    make(wrap,'span',{textContent:unit}).setAttribute('aria-hidden','true');
  }
  // Keep previews ephemeral until pointer release. A canceled drag never consumes Undo.
  function scrub(handle,input,previewValue) {
    handle?.classList.add('scrub');
    input.classList.add('scrub-input');
    if (handle) handle.onpointerdown = begin;
    input.onpointerdown = begin;
    function begin(event) {
      const origin = event.currentTarget;
      // Preserve text selection once focused and native touch editing.
      if (origin === input && (event.pointerType === 'touch' || input.matches(':focus') && !event.altKey)) return;
      if (!event.isPrimary || event.button || pending || transient || !Number.isFinite(input.valueAsNumber)) return;
      const start = input.valueAsNumber, x = event.clientX;
      let moved = false, frame;
      origin.setPointerCapture(event.pointerId);
      const cancel = e => {
        if (e.type === 'keydown' && e.key !== 'Escape') return;
        e.stopPropagation();
        finish(false);
      };
      const cleanup = new AbortController();
      const opts = {signal:cleanup.signal,capture:true};
      function finish(commit) {
        cleanup.abort();
        cancelAnimationFrame(frame);
        if (origin.hasPointerCapture(event.pointerId)) origin.releasePointerCapture(event.pointerId);
        if (!moved) return;
        finishPress();
        if (commit && input.isConnected && input.valueAsNumber !== start) input.dispatchEvent(new Event('change'));
        else if (input.isConnected) {
          input.value = start;
          if (previewValue) restore(cursor);
        }
      }
      origin.addEventListener('pointermove',e=>{
        if (e.pointerId !== event.pointerId) return;
        const dx = e.clientX-x;
        if (!moved && Math.abs(dx)<(origin === input ? 5 : 3)) return;
        moved = true;
        const step = e.shiftKey ? 10 : e.altKey && input.step !== '1' ? 0.1 : 1;
        const next = Math.max(+input.min,Math.min(+input.max,round(start+Math.round(dx)*step)));
        if (next === input.valueAsNumber) return;
        input.value = next;
        cancelAnimationFrame(frame);
        if (previewValue) frame = requestAnimationFrame(()=>{ if (input.isConnected) previewValue(next); });
      },opts);
      origin.addEventListener('pointerup',()=>finish(true),opts);
      origin.addEventListener('lostpointercapture',cancel,opts);
      origin.addEventListener('pointercancel',cancel,opts);
      workspace.addEventListener('keydown',cancel,opts);
      workspace.addEventListener('blur',cancel,{signal:cleanup.signal});
    };
  }
  function numberField(container, label, value, max, change, min = 0, unit = 'px') {
    const row = make(container,'label',{className:'property'});
    const handle = make(row,'span',{textContent:label});
    const input = make(row,'input',{type:'number',min,max,step:unit === '%' ? 1 : 'any',placeholder:value == null ? 'Mixed' : 'Auto'});
    input.setAttribute('aria-label', (label + ' ' + unit).trim());
    if (unit) withUnit(input,unit);
    if (value != null && Number.isFinite(value)) {
      input.defaultValue = value;
      scrub(handle,input,container.id === 'batch-fields' ? undefined : n=>change(n,false));
    }
    input.onchange = () => {
      const n = input.valueAsNumber;
      if (!Number.isFinite(n) || !input.validity.valid || change(n) === false) {
        input.value = Number.isFinite(value) ? value : '';
        say('Enter a value from ' + min + ' to ' + max + ' within every target’s limits.');
      }
    };
    return input;
  }
  function numericGroup(container, label, keys, max) {
    const value = uniform(readValues(editNode(),keys));
    const px = value?.endsWith('px') && !value.includes(' ') ? parseFloat(value) : value == null ? null : NaN;
    const update = (n,commit = true) => previewPatch(Object.fromEntries(keys.map(key=>[key,n+'px'])),commit);
    numberField(container,label,px,max,update);
    return update;
  }
  function choicesFor(container, key, label, values, styles) {
    const row = make(container,'div',{className:'property'});
    make(row,'span',{textContent:label});
    const raw = styles.getPropertyValue(key);
    const current = key === 'border-style' && raw.includes(' ') ? '' :
      values.includes('flex-end') ? raw.replace(/^flow-/,'flex-') : raw;
    const options = values.map(v=>[v,v[0].toUpperCase()+v.slice(1).replaceAll('-',' '),Object.hasOwn(icons,v) ? v : undefined]);
    choiceField(row,label,options,current,value=>commitPatch({[key]:value}));
  }
  function peers() {
    const target = editNode();
    const role = target.getAttribute('role');
    const found = [];
    for (const el of target.parentElement.children) {
      if (el.localName !== target.localName || el.getAttribute('role') !== role) continue;
      if (target.classList.length && ![...target.classList].some(c=>el.classList.contains(c))) continue;
      if (valid(el) && getComputedStyle(el).visibility === 'visible') found.push(el);
      if (found.length === 30) break;
    }
    return found;
  }
  let cornersOpen = false;
  function buildExtras(styles) {
    const target = editNode();
    const size = group(layout,'dimensions','pair');
    numericGroup(size,'Width',['width'],4096);
    numericGroup(size,'Height',['height'],4096);
    if (styles.display.includes('flex')) {
      choicesFor(layout,'flex-direction','Direction',['row','column','row-reverse','column-reverse'],styles);
      choicesFor(layout,'align-items','Align',['flex-start','center','flex-end','stretch','baseline'],styles);
      choicesFor(layout,'justify-content','Justify',['flex-start','center','flex-end','space-between','space-around','space-evenly'],styles);
    }
    choicesFor(typography,'font-weight','Weight',['300','400','500','600','700','800','900'],styles);
    numberField(typography,'Letter spacing',styles.letterSpacing === 'normal' ? 0 : parseFloat(styles.letterSpacing),24,
      (n,commit) => previewPatch({'letter-spacing': n+'px'},commit),-5);
    const row = group(paint,'appearance','row');
    make(row,'strong',{textContent:'Appearance'});
    action(row,'Match style',pickReference,'copy');
    const setRadius = numericGroup(paint,'Radius',corners,9999);
    const radius = uniform(readValues(target,corners));
    if (/^\d+px$/.test(radius) && parseInt(radius) <= 128) {
      const track = make(paint,'input',{type:'range',min:0,max:128,value:parseInt(radius)});
      track.setAttribute('aria-label','Corner radius');
      syncRange(track);
      track.oninput = () => {
        resetAgent();
        syncRange(track);
        paint.querySelector('input[type=number]').value = track.value;
        transient = combine(Object.fromEntries(corners.map(key => [key,track.value+'px'])));
        render();
      };
      track.onchange = () => setRadius(track.valueAsNumber);
    }
    const presets = group(paint,'radii','row');
    const counts = new Map();
    for (const peer of peers()) {
      if (peer === target) continue;
      const value = uniform(readValues(peer,corners));
      if (/^\d{1,3}px$/.test(value)) counts.set(value,(counts.get(value) || 0)+1);
    }
    const common = [...counts].sort((a,b) => b[1]-a[1]).find(([,n]) => n >= 2);
    for (const n of new Set([0,4,8,12,16,24,9999])) {
      const el = button(presets,n === 9999 ? 'Pill' : String(n),() => setRadius(n));
      el.setAttribute('aria-pressed',String(radius === n+'px'));
      if (n === 9999) el.dataset.tip = 'Fully rounded';
    }
    if (common) button(paint,'Use '+common[0]+' like '+common[1]+' siblings',() => setRadius(parseInt(common[0],10)),'suggestion');
    const details = make(paint,'details',{open:cornersOpen});
    details.ontoggle = () => { if (details.isConnected) cornersOpen = details.open; };
    make(details,'summary',{textContent:'Individual corners'});
    const pair = group(details,'','pair');
    corners.forEach((key,i) => numericGroup(pair,['Top left','Top right','Bottom right','Bottom left'][i],[key],9999));
    const stroke = group(paint,'stroke','pair');
    choicesFor(stroke,'border-style','Border',['none','solid','dashed','dotted','double'],styles);
    numericGroup(stroke,'Border width',borders,64);
    numberField(paint,'Opacity',Math.round(Number(styles.opacity)*100),100,(n,commit) => previewPatch({opacity:String(n/100)},commit),0,'%');
    make(paint,'strong',{textContent:'Colors'});
  }

  function buildBatch() {
    const nodes = elements();
    const initial = area.adjustment || 'set';
    segmented(layout,'Adjustment',[['set','Set value'],['delta','Adjust by']],initial,update);
    const fields = group(layout,'batch-fields');
    function update(value) {
      fields.replaceChildren();
      area.adjustment = value;
      const delta = value === 'delta';
      for (const [label,keys,max,min = 0] of [
        ['Padding',padding,200],['Radius',corners,9999],['Font size',['font-size'],160,8],
        ['Width',['width'],4096],['Height',['height'],4096],['Border width',borders,64]
      ]) {
        const values = nodes.flatMap(n => readValues(n,keys));
        if (values.some(v => !/^\d+(\.\d+)?px$/.test(v))) continue;
        const value = uniform(values);
        numberField(fields,label,delta ? 0 : value ? parseFloat(value) : null,max,n => {
          const batch = area.parts.map((_,i) => ({...patchAt(history[cursor],i)}));
          for (const node of nodes) {
            const i = area.parts.indexOf(node);
            if (stale(node)) return false;
            const current = readValues(node,keys);
            for (const [j,key] of keys.entries()) {
              const amount = n + (delta ? parseFloat(current[j]) : 0);
              if (!Number.isFinite(amount) || amount < min || amount > max) return false;
              batch[i][key] = amount+'px';
            }
          }
          commitPatch({batch});
        },delta ? -max : min);
      }
    }
    update(initial);
  }

  const optionsDialog = make(ui,'dialog',{className:'surface',id:'edit-options'});
  function optionsFor(title, entries, label, onConfirm) {
    optionsDialog.replaceChildren();
    make(optionsDialog,'h2',{textContent:title});
    const checks = entries.map(([name,checked]) => {
      const row = make(optionsDialog,'label',{textContent:name});
      return make(row,'input',{type:'checkbox',checked});
    });
    const actions = group(optionsDialog,'','row');
    button(actions,'Cancel',() => optionsDialog.close());
    const confirm = button(actions,label,() => {
      const selected = entries.filter((_,i) => checks[i].checked);
      optionsDialog.close();
      onConfirm(selected);
    },'primary');
    function syncChoice() {
      const count = checks.filter(c => c.checked).length;
      confirm.disabled = !count || count > 5;
    }
    checks.forEach(c => c.onchange = syncChoice);
    syncChoice();
    optionsDialog.showModal();
  }
  function pickReference() {
    if (pending || transient) return say('Finish the current request first.');
    pickScroll = [scrollX, scrollY];
    pickerOrigin = ui.activeElement;
    mode = 'reference';
    preparePicking();
    shield.hidden = false;
    if (!focusPicker()) return;
    say('Pick a reference element. Escape to cancel.');
    sync();
  }
  function matchReference(node) {
    const dest = editNode();
    cancelPicking();
    if (!node || node === dest || !dest) return say('Pick another visible element.');
    const entries = [];
    for (const [name,keys,max] of [['Corners',corners,9999],['Padding',padding,200],['Border width',borders,64],
      ['Font size',['font-size'],160],['Colors',['color','background-color']]]) {
      if (!agent.hidden && ['Corners','Border width'].includes(name)) continue;
      const values = readValues(node,keys).map(v => name === 'Colors' ? parseColorLiteral(v) : v);
      if (values.every(v => max ? /^\d+(?:\.\d{1,2})?px$/.test(v) && parseFloat(v) <= max && (name !== 'Font size' || parseFloat(v)>=8) : !!v)) {
        entries.push([name,false,Object.fromEntries(keys.map((key,i) => [key,values[i]]))]);
      }
    }
    if (!entries.length) return say('No compatible style values.');
    if (!agent.hidden) return optionsFor('Share style values',entries,'Include reference',items => {
      if (dest === target && valid(dest) && valid(node)) setReference(Object.assign({},...items.map(item => item[2])));
    });
    optionsFor('Match style',entries,'Match selected',items => {
      if (dest === editNode() && valid(dest) && valid(node)) commitPatch(Object.assign({},...items.map(item => item[2])));
    });
  }

  const inline = make(ui,'dialog',{id:'inline-edit',className:'surface'});
  const inlineField = make(inline,'textarea',{rows:2,maxLength:1200});
  inlineField.setAttribute('aria-label','Inline text');
  const inlineActions = group(inline,'','row');
  button(inlineActions,'Cancel',() => inline.close());
  const done = button(inlineActions,'Done',null,'primary');
  inlineField.onkeydown = e => {
    if (!e.isComposing && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); done.click(); }
  };
  box.ondblclick = event => {
    if (!box.classList.contains('editable')) return;
    if (segments.length === 1) return inlineEdit(0);
    const range = document.createRange();
    const {x,y} = appPoint(event);
    const index = segments.findIndex(part => {
      range.selectNodeContents(part.node);
      return [...range.getClientRects()].some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    });
    if (index >= 0) inlineEdit(index);
    else say('Choose a text segment in the inspector.');
  };
  function inlineEdit(i) {
    const target = editNode();
    const el = target, part = segments[i];
    if (!el || !part || original || pending) return;
    const range = document.createRange();
    range.selectNodeContents(part.node);
    const box = screenRect(range.getBoundingClientRect());
    inlineField.value = part.last;
    inline.showModal();
    const b = rect(inline);
    inline.style.left = Math.max(8,Math.min(workspace.innerWidth-b.width-8, box.left-12))+'px';
    inline.style.top = Math.max(8,Math.min(workspace.innerHeight-b.height-8, box.top-12))+'px';
    inlineField.select();
    done.onclick = () => {
      if (!inlineField.value.trim()) return inlineField.focus();
      inline.close();
      if (el !== editNode() || segments[i] !== part || part.node.data !== part.last || part.node.parentNode !== el) return say('Text changed. Select again.');
      if (inlineField.value === part.last) return;
      const copy = {...focusedPatch().copy, [i]:inlineField.value};
      if (inlineField.value === part.source) delete copy[i];
      edit('copy',Object.keys(copy).length ? copy : undefined,true);
      buildControls();
    };
  }
  function syncRange(input) {
    const span = Number(input.max) - Number(input.min);
    const pct = span > 0 ? 100 * (input.valueAsNumber - Number(input.min)) / span : 0;
    input.style.setProperty('--progress', Math.min(100, Math.max(0, pct)) + '%');
  }

  function buildControls() {
    dismissChoices?.();
    const target = editNode();
    refreshFields = false;
    layout.replaceChildren();
    typography.replaceChildren();
    paint.replaceChildren();
    controls.inert = false;
    segments = marks.get(target)?.segments || [];
    editors[1].hidden = editors[2].hidden = elementFocused() && !individual;
    if (elementFocused() && !individual) {
      editPane = 'Layout';
      if (!controls.hidden) {
        const scroll = panel.scrollTop;
        switchPane('Layout');
        panel.scrollTop = scroll;
      }
      return buildBatch();
    }
    if (!target) return;
    for (const [i, part] of segments.entries()) {
      const label = make(typography, 'label', { textContent: segments.length > 1 ? 'Content ' + (i + 1) : 'Content' });
      const field = make(label, 'textarea', { value: part.last, maxLength: 1200, rows: 2 });
      const change = commit => {
        const copy = { ...focusedPatch().copy, [i]: field.value };
        if (!field.value.trim() || field.value === part.source) delete copy[i];
        edit('copy', Object.keys(copy).length ? copy : undefined, commit);
        if (commit) field.value = part.last;
      };
      field.oninput = () => change(false);
      field.onchange = () => change(true);
      action(typography,segments.length > 1 ? 'Edit text ' + (i+1) : 'Edit text',() => inlineEdit(i),'Refine');
    }

    if (!segments.length) make(typography, 'small', { textContent: 'Select a text element to edit its wording.' });
    else make(typography, 'small', { textContent: target.childElementCount ?
      'Select nested text separately. ' : '' });
    const styles = getComputedStyle(target);
    const props = [
      ['padding-top', 'Top', 0, 200], ['padding-right', 'Right', 0, 200],
      ['padding-bottom', 'Bottom', 0, 200], ['padding-left', 'Left', 0, 200],
      ['font-size', 'Font size', 8, 160], ['line-height', 'Line height', 8, 240],
    ];
    if (/grid|flex/.test(styles.display)) props.unshift(['row-gap', 'Row gap', 0, 200], ['column-gap', 'Column gap', 0, 200]);
    make(layout, 'strong', { textContent: 'Padding' });
    for (const [key, label, min, max] of props) {
      const current = styles.getPropertyValue(key);
      if (!current.endsWith('px') && current !== 'normal') continue;
      const n = current === 'normal' ? 0 : parseFloat(current);
      if (n > max || (current !== 'normal' && n < min)) continue;
      const row = group(['font-size', 'line-height'].includes(key) ? typography : layout, '', 'edit');
      if (key.endsWith('gap')) layout.insertBefore(row, layout.querySelector('strong'));
      const handle = make(row, 'span', { textContent: label });
      const input = type => {
        const el = make(row, 'input', { type, min, max, step: 1 });
        el.setAttribute('aria-label', label + (type === 'number' ? ' px' : ''));
        return el;
      };
      const slider = input('range'), number = input('number');
      withUnit(number,'px');
      number.step = 'any';
      scrub(handle,number,()=>number.dispatchEvent(new Event('input')));
      slider.value = n;
      syncRange(slider);
      if (current === 'normal') slider.setAttribute('aria-valuetext', 'Auto');
      number.defaultValue = current === 'normal' ? '' : round(n);
      number.placeholder = 'Auto';
      for (const el of [slider, number]) {
        const update = commit => {
          if (!el.validity.valid || !Number.isFinite(el.valueAsNumber)) {
            if (commit) restore(cursor);
            return;
          }
          (el === slider ? number : slider).value = el.value;
          slider.removeAttribute('aria-valuetext');
          syncRange(slider);
          edit(key, el.valueAsNumber + 'px', commit);
        };
        el.oninput = () => update(false);
        el.onchange = () => update(true);
      }
    }
    buildExtras(styles);
    buildPaint(styles);
    choicesFor(typography,'text-align','Text align',['start','center','end'],styles);
  }

  let pickScroll, pickerOrigin;
  function focusPicker() {
    shield.focus({preventScroll:true});
    if (ui.activeElement === shield) return true;
    cancelPicking(false);
    say('Close the app dialog before selecting.');
    return false;
  }
  surface.addEventListener('focusin', event => {
    if (!mode || event.target === host) return;
    cancelPicking(false);
    say('Selection ended because focus moved to the app.');
  }, {capture:true,signal:life.signal});
  function preparePicking() {
    // Keep a fitted page in place while the user points at it.
    if (canvas && current !== 'desktop' && !narrow()) panel.inert = true;
    else panel.hidden = true;
  }
  function start(next, append = false) {
    if (pick.disabled && !(next === 'area' && append && area && !transient && !pending && !resizing && !original)) return;
    if (Object.keys(history[cursor]).length) append = true;
    if (!mode) {
      pickerOrigin = ui.activeElement;
      pickScroll = [scrollX, scrollY];
    }
    redrawing = undefined;
    adding = append && !!selected();
    corner = lastBox = hover = drag = undefined;
    picker.showValue(next);
    mode = next;
    preparePicking();
    shield.hidden = false;
    if (!focusPicker()) return;
    say(next === 'area' ? 'Drag an area or tap a gap.' : adding ? '' :
      next === 'auto' ? 'Click or drag to select. Shift adds. Alt draws an area.' : 'Pick an element.');
    sync();
    schedule();
  }
  function updateSelection(next, operation) {
    const parts = operation === 'replace' ? [] : partsNow().slice();
    if (cursor && operation === 'toggle' && next.some(n=>parts.includes(n))) return say('Use the selection list to remove a target.');
    if (operation === 'append' && next.every(key => parts.includes(key))) return say('Already selected. Shift-click to remove.');
    for (const key of next) {
      const index = parts.indexOf(key);
      if (index < 0) parts.push(key);
      else if (operation === 'toggle') parts.splice(index, 1);
    }
    if (parts.some(stalePart => !(stalePart instanceof HTMLElement) && stale(stalePart))) return say('Selection moved. Escape to restore.');
    if (parts.length > 5) return say('Select up to five targets. Try a smaller selection.');
    if (!parts.length) return clear();
    const more = adding && parts.length < 5;
    chooseAreas(parts);
    if (more) start(preferredMode,true);
    return true;
  }
  function pickTargets(r) {
    const candidates = [];
    const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!(node instanceof HTMLElement)) continue;
      const interactive = node.closest('button,a[href],label,select,[role=button]');
      if (interactive && interactive !== node) continue;
      if (!interactive && !node.matches('input,textarea,img,video,canvas,[role=img]') &&
          ![...node.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
      const b = rect(node), x = b.left + b.width / 2, y = b.top + b.height / 2;
      if (!b.width || !b.height || x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      const style = getComputedStyle(node);
      if (style.visibility !== 'visible' || style.opacity === '0' || !node.contains(hitAt(x,y))) continue;
      candidates.push(node);
      if (candidates.length > 5) break;
    }
    return candidates;
  }
  function pickElement(el, shift) {
    if (!el) return say('Try a visible element or choose Area.');
    updateSelection([el], shift ? 'toggle' : adding ? 'append' : 'replace');
  }
  function hitAt(x, y) {
    return document.elementsFromPoint(x, y).find(valid);
  }
  function draw(r) { outline(r, mode === 'area' || drag.free ? 'Area' : 'Select'); }
  function bounds(x, y) {
    return new DOMRect(Math.min(x, drag.x), Math.min(y, drag.y), Math.abs(x - drag.x), Math.abs(y - drag.y));
  }
  // A tap can synthesize a click after pointerup has already removed the shield.
  shield.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  shield.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    drag = { ...appPoint(event), shift: event.shiftKey, free: event.altKey };
    shield.setPointerCapture(event.pointerId);
  };
  shield.onpointermove = e => {
    const {x,y} = appPoint(e);
    if (mode === 'area' || (drag && mode === 'auto')) {
      if (drag) draw(bounds(x, y));
      return;
    }
    hover = hitAt(x, y);
    outline(hover && rect(hover), hover && elementName(hover));
  };
  shield.onpointercancel = cancelPicking;
  shield.onpointerup = event => {
    if (!drag || !event.isPrimary) return;
    const {x,y} = appPoint(event);
    const { shift, free } = drag;
    let r = bounds(x, y);
    drag = undefined;
    if (mode === 'area' && corner) {
      if (corner === true) { corner = { x, y }; return say('Tap the opposite corner.'); }
      r = new DOMRect(Math.min(x, corner.x), Math.min(y, corner.y), Math.abs(x - corner.x), Math.abs(y - corner.y));
      corner = undefined;
    }
    if (mode === 'reference') return matchReference(hitAt(x,y));
    const previous = adding || shift ? partsNow() : [];
    if (mode === 'area' || free) {
      return selectArea(Math.max(r.width,r.height) < 6 ? new DOMRect(x - 8,y - 8,16,16) : r, previous);
    }
    if (mode === 'auto' && Math.max(r.width,r.height) >= 6) {
      const nodes = pickTargets(r);
      if (!nodes.length) return selectArea(r,previous);
      if (updateSelection(nodes, previous.length ? 'append' : 'replace') && !previous.length) {
        lastBox = r;
        sync();
      }
      return;
    }
    const hit = hitAt(x,y);
    if (!hit && mode === 'auto') return selectArea(new DOMRect(x-8,y-8,16,16),previous);
    pickElement(hit, shift);
  };
  function cancelPicking(restore = true) {
    if (pickScroll) window.scrollTo({ left:pickScroll[0], top:pickScroll[1], behavior:'instant' });
    if (!selected()) {
      clear();
      if (restore !== false) pick.focus({preventScroll:true});
      return;
    }
    drag = hover = mode = redrawing = corner = lastBox = undefined;
    adding = false;
    picker.showValue(preferredMode);
    panel.inert = false;
    panel.hidden = false;
    shield.hidden = true;
    say('');
    sync();
    schedule();
    const back = pickerOrigin?.isConnected && pickerOrigin.getClientRects().length && !pickerOrigin.disabled ?
      pickerOrigin : pick.disabled ? inspect : pick;
    if (restore !== false) back.focus({preventScroll:true});
  }
  function pickRegion(message) {
    start('area', true);
    say(message);
  }
  function showRegions() {
    for (const [i, part] of area.parts.entries()) {
      const item = marks.get(part);
      const row = make(regions, 'div', { className: 'row' });
      const moved = !(part instanceof HTMLElement) && stale(part);
      const focus = button(row,(i+1)+'. '+(moved ? 'Area moved' : item.name),() => focusPart(part));
      focus.dataset.id = i;
      if (moved) button(row,'Redraw',()=>{
        pickRegion('Draw a replacement for this area.');
        redrawing = part;
      });
      icon(button(row, '', () => {
        const rest = area.parts.filter(p => p !== part);
        const remove = () => rest.length ? chooseAreas(rest,rest.includes(area.active) ? area.active : rest.at(-1)) : clear();
        if (cursor && Object.keys(patchAt(history[cursor],i)).length)
          confirmAction('Remove target?', 'This also removes its preview changes.', 'Remove target',remove);
        else remove();
      }, 'destructive'), 'exit', 'Deselect ' + (i + 1), true);
    }
    if (area.parts.length >= 5) make(regions, 'small', { textContent: 'Deselect a target to add another.' });
  }
  function chooseAreas(parts, part = parts.at(-1)) {
    if (parts.length === 1 && part instanceof HTMLElement) return choose(part);
    choose(null, { parts, active: part, rect: boundsOf(part), label: 'Selection in this viewport' });
  }
  function selectArea(input, parts = partsNow()) {
    const x = Math.max(0, input.left), y = Math.max(0, input.top);
    const r = new DOMRect(x, y, Math.min(innerWidth, input.right) - x, Math.min(innerHeight, input.bottom) - y);
    drag = undefined;
    if (!redrawing && parts.some(stale)) return say('Selection moved. Escape to restore.');
    if (!redrawing && parts.length >= 5) return say("Select up to five targets.");
    if (r.width < 4 || r.height < 4) return say('Mark a larger area inside the page.');
    if (parts.some(p => p !== redrawing && !(p instanceof HTMLElement) && ['x', 'y', 'width', 'height'].every(k => Math.abs(p.rect[k] - r[k]) < 3))) {
      return say('Already selected. Mark another area or press Escape.');
    }
    const gap = neighbors(r);
    const anchor = hitAt(x + r.width / 2, y + r.height / 2);
    const label = 'Area ' + dims(r) + ' at ' + round(r.left) + ', ' + round(r.top) +
      ' · scroll ' + round(scrollX) + ', ' + round(scrollY);
    const next = { gap, label, rect: r, anchor, path: anchor && describe(anchor),
      x: scrollX, y: scrollY, w: innerWidth, h: innerHeight };
    if (redrawing) {
      Object.assign(redrawing, next);
      chooseAreas(parts, redrawing);
      for (const item of items) if (item.mark === active) item.description = summary();
    } else {
      const more = adding && parts.length < 4;
      chooseAreas([...parts,next]);
      if (more) start(preferredMode,true);
    }
  }
  function stale(a) {
    if (a instanceof HTMLElement) return !marks.has(a) || outdated(marks.get(a));
    if (a.x !== scrollX || a.y !== scrollY || a.w !== innerWidth || a.h !== innerHeight) return true;
    // A modal makes the page inert. Recheck the hit after closing it, before delivery.
    if (reviewDialog.open || results.open) return false;
    if (a.anchor && (a.anchor !== hitAt(a.rect.x + a.rect.width / 2, a.rect.y + a.rect.height / 2) ||
        a.path !== describe(a.anchor))) return true;
    if (!a.gap) return false;
    const current = neighbors(a.rect);
    return current?.text !== a.gap.text ||
      a.gap.anchors.some(({ el, path }, i) => current.anchors[i].el !== el || path !== describe(el));
  }
  ui.addEventListener('keydown', e => {
    if (!menu.hidden && e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
    if (e.key === 'Escape' && !agentStatus.hidden && header.contains(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      hideTip();
      setStatusOpen(false);
      return;
    }
    if (e.key === 'Escape' && (!tip.hidden || pinnedTip)) { hideTip(); e.preventDefault(); e.stopPropagation(); return; }
    hideTip();
    e.stopPropagation();
    if (ui.querySelector('#color-picker[open]') || results.open || reviewDialog.open || settings.open || exit.open || inline.open || optionsDialog.open || custom.open) return;
    if (e.key === 'Escape') {
      if (!launcher.hidden) return expand();
      if (mode) return cancelPicking();
      panel.hidden = true;
      pick.disabled ? inspect.focus() : pick.focus();
      return;
    }
    if (mode && e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      const stops = [shield,...selectionBar.querySelectorAll('button:enabled:not([hidden])'),...(pick.disabled ? [] : [pick])];
      const index = stops.indexOf(e.target);
      stops[(index + (e.shiftKey ? stops.length-1 : 1)) % stops.length].focus();
      return;
    }
    if (e.target !== shield) return;
    if (e.key === ' ') e.preventDefault();
    if (e.key === 'Enter' && hover) {
      e.preventDefault();
      if (mode === 'reference') return matchReference(hover);
      if (mode === 'area') selectArea(rect(hover), adding ? partsNow() : []);
      else pickElement(hover, e.shiftKey);
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
    if (hover?.isConnected) walker.currentNode = hover;
    const prev = ['ArrowLeft', 'ArrowUp'].includes(e.key);
    let el;
    do { el = prev ? walker.previousNode() : walker.nextNode(); } while (el && !valid(el));
    if (el) {
      hover = el;
      el.scrollIntoView({ block: 'nearest' });
      shield.setAttribute('aria-label',elementName(el)+'. Enter to select, Escape to cancel.');
      outline(rect(el), elementName(el));
    }
  });
  bar.onkeydown = e => {
    if (e.target.tagName !== 'BUTTON' || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const buttons = [...bar.querySelectorAll('button:enabled')];
    buttons[(buttons.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length].focus();
  };
  function popover(el,anchor,close = () => el.close()) {
    const outside = e => { if (!e.composedPath().includes(el)) close(); };
    const position = () => {
      const b = rect(anchor), p = rect(el);
      el.style.left = Math.max(8, Math.min(workspace.innerWidth-p.width-8,b.right-p.width))+'px';
      el.style.top = Math.max(8, Math.min(workspace.innerHeight-p.height-8,b.top >= p.height+12 ? b.top-p.height-8 : b.bottom+8))+'px';
    };
    const dispose = new AbortController();
    life.signal.addEventListener('abort',()=>dispose.abort(),{signal:dispose.signal});
    const observer = new ResizeObserver(position);
    observer.observe(el);
    el.addEventListener('close',()=>{
      observer.disconnect();
      dispose.abort();
    },{once:true});
    el.addEventListener('keydown',event=>{
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      event.preventDefault();
      if (pinnedTip || tipOwner?.classList.contains('help-trigger')) return hideTip();
      close();
      anchor.focus({preventScroll:true});
    },{signal:dispose.signal});
    document.addEventListener('pointerdown',outside,{capture:true,signal:dispose.signal});
    if (canvas) surface.addEventListener('pointerdown',outside,{capture:true,signal:dispose.signal});
    ui.addEventListener('focusin',outside,{signal:dispose.signal});
    workspace.addEventListener('resize',position,{signal:dispose.signal});
    el.show();
    position();
    reveal(el);
  }
  function openViewport(anchor) {
    for (const field of [widthInput,heightInput]) field.removeAttribute('aria-invalid');
    showViewport();
    widthInput.value = innerWidth;
    heightInput.value = innerHeight;
    popover(custom,anchor);
  }
  function requestViewport(next) {
    if (pending || transient || resizing || mode) return;
    if (next === current && !next.startsWith('custom:')) return;
    if (area || cursor) {
      confirmAction('Change viewport?',area?.parts.some(key=>!(key instanceof HTMLElement)) ?
        'Area selections may need to be marked again. Save your comments first.' :
        'Return to this size before approving a draft. The app may reset its layout.',
        'Resize',()=>changeViewport(next),false);
    } else changeViewport(next);
  }
  async function changeViewport(next) {
    if (pending || transient || resizing || mode) return;
    resizing = true;
    resetAgent();
    try {
      if (!await window.polishUpControl(next)) throw Error();
      current = next;
      fitPanel();
      await verifier.settle([]);
      if (target) place(sideFor(rect(target)));
      if (target || elementFocused()) {
        buildControls();
        controls.inert = original;
      }
      if (next.startsWith('custom:') && next !== 'custom:'+innerWidth+'x'+innerHeight)
        say('Window limit: '+innerWidth+' × '+innerHeight+' px.');
      schedule();
    } catch { say('Could not change the viewport.', 4200, 'error'); }
    finally { resizing = false; showViewport(); sync(); }
  }

  function summary() {
    const part = area?.active instanceof HTMLElement ? {path:describe(area.active)} : area?.active;
    const location = part ? [part.label,part.gap?.text,part.path,...(part.gap?.anchors || []).map(a=>a.path)] : [path];
    return [...location,'Viewport '+innerWidth+' × '+innerHeight].filter(Boolean).join('\n');
  }
  function unshare(item) {
    if (shared.delete(item) && pending?.notes) resetAgent('Included comment changed. Request canceled.');
  }
  function saveNote() {
    if (!editing && !selected()) return;
    const text = note.value.trim();
    if (!text) {
      noteHint.textContent = 'Write a comment before saving.';
      return note.focus();
    }
    if (editing) {
      unshare(editing);
      editing.text = text;
      delete editing.revision;
    }
    else if (items.length >= 20) return say('Copy or remove a comment first.');
    else {
      pinItem(active);
      if (!active.saved) return;
      items.push({mark:active,description:summary(),text,checked:true});
    }
    if (!editing) active.unsaved = '';
    note.value = active.unsaved || '';
    editing = undefined;
    list();
    schedule();
  }
  function noteScope(mark) {
    return localOnly && mark ? items.filter(n => n.mark === mark) : items;
  }
  function list() {
    filters.hidden = !active || !items.some(n => n.mark !== active);
    local.setAttribute('aria-pressed', String(localOnly));
    all.setAttribute('aria-pressed', String(!localOnly));
    queue.replaceChildren();
    icon(save, editing ? 'apply' : 'plus', editing ? 'Update comment' : 'Save comment');
    for (const item of noteScope(active)) {
      const row = make(queue, 'div', { className: 'row' });
      const check = make(row, 'input', { type: 'checkbox', checked: item.checked });
      check.setAttribute('aria-label', 'Include comment');
      check.onchange = () => { item.checked = check.checked; sync(); };
      const locate = button(row, '', () => visit(item.mark, 'Comments'), 'locate');
      make(locate, 'small', { textContent: item.mark.name });
      make(locate, 'span', { textContent: item.text });
      locate.setAttribute('aria-pressed', String(active === item.mark));
      icon(button(row, '', () => {
        if (!visit(item.mark, 'Comments')) return;
        if (editing) editing.revision = note.value;
        else active.unsaved = note.value;
        editing = item;
        note.value = item.revision ?? item.text;
        icon(save, 'apply', 'Update comment');
        sync();
        note.focus();
      }), 'Refine', 'Edit comment', true);
      icon(button(row, '', () => confirmAction('Delete comment?', 'The mark will stay on the page.', 'Delete comment', () => {
        if (item === editing) { editing = undefined; note.value = active.unsaved || ''; }
        unshare(item);
        items.splice(items.indexOf(item), 1);
        list();
        schedule();
      }), 'destructive'), 'trash', 'Delete comment', true);
    }
    sync();
  }
  function copyNotes() {
    const groups = [];
    for (const item of noteScope(active)) {
      if (!item.checked) continue;
      let group = groups.find(g=>g.mark === item.mark && g.description === item.description);
      if (!group) {
        group = {mark:item.mark,description:item.description,comments:[]};
        groups.push(group);
      }
      group.comments.push('Comment: '+JSON.stringify(item.text));
    }
    const entries = groups.map(({mark,description,comments},i) =>
      ['Target '+(i+1),description,...(outdated(mark) ? ['Target changed. Reselect before editing.'] : []),...comments].join('\n'));
    if (entries.length) exportContext('Selected comments',entries.join('\n\n'));
  }
  function exportContext(title,data) {
    const body = data.replace(/\r\n?|[\u2028\u2029]/g,'\n').replaceAll('\n','\n    ');
    return exportMarkdown('## PolishUp · '+title+'\n\nPage context only. Confirm scope in chat before editing.\n\n    '+body);
  }
  async function exportMarkdown(text) {
    try {
      await workspace.navigator.clipboard.writeText(text);
      say('Copied to clipboard', 2400, 'success');
      return true;
    } catch {
      const dialog = make(ui,'dialog',{className:'surface',id:'copy-fallback'});
      dialog.setAttribute('aria-label','Copy manually');
      make(dialog,'h2',{textContent:'Copy manually'});
      make(dialog,'p',{textContent:'Clipboard access was blocked. Copy the selected text.'});
      const output = make(dialog,'textarea',{readOnly:true,rows:8,value:text});
      output.setAttribute('aria-label','Markdown');
      button(dialog,'Close',()=>dialog.close(),'primary');
      dialog.onclose = ()=>dialog.remove();
      dialog.showModal();
      output.focus();
      output.select();
    }
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, true);
  window.addEventListener('hashchange', schedule);
  window.navigation?.addEventListener('navigatesuccess', schedule);
  new MutationObserver(() => {
    if (marks.size || route !== location.href) schedule();
  }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  let wakeAgent, pickupEnd = '';
  function feedbackDestination() {
    if (!connected) return 'Copy full request';
    return wakeAgent ? (wakeAgent.monitor ? 'Queue and notify chat' : 'Queue for automatic pickup') : 'Queue for agent';
  }
  function updateConnection() {
    const canRecover = !connected && !outstanding && reconnectUntil > Date.now();
    const focusedAction = agentStatus.contains(ui.activeElement) && ui.activeElement;
    const state = !connected ? 'Offline' : pending ? (queued ? 'Queued' : handoff && !handoff.claimed ? 'Sending' : 'Picked up') :
      outstanding ? 'Check chat' : wakeAgent ? listenerLabel.textContent : 'Manual pickup';
    const shortWait = wakeAgent?.until < expiresAt - 1000;
    const deadline = shortWait ? wakeAgent.until : connected ? expiresAt : canRecover && reconnectUntil;
    const detail = pending ? (queued ? (copyPrompt.hidden ? 'Waiting for pickup' : 'Pickup code needed') :
      state === 'Sending' ? 'Confirming pickup' : 'Awaiting reply') :
      outstanding ? 'Check previous work' : pickupEnd && connected && !wakeAgent ? pickupEnd :
      deadline ? (shortWait ? 'Until ' : connected ? 'Ends ' : 'Reconnect by ') + localTime(deadline,shortWait) :
      connected ? 'Paste code in chat' : 'Copy only';
    const setText = (node,value)=>{ if (node.textContent !== value) node.textContent = value; };
    stateLabel.hidden = !!wakeAgent;
    listenerLabel.hidden = !wakeAgent;
    if (!wakeAgent) setText(stateLabel,state);
    setText(stateDetail,detail);
    reconnectAgent.hidden = !canRecover;
    stopListening.hidden = !wakeAgent;
    copyFromStatus.hidden = !connected || !pending || !queued || copyPrompt.hidden;
    enablePickup.hidden = !connected || !!pending || !!outstanding || !!wakeAgent;
    if (focusedAction?.hidden) connection.focus({preventScroll:true});
    connection.dataset.phase = !connected || !expiryNotice.hidden || outstanding && !pending ? 'warning' :
      pending || wakeAgent?.monitor ? 'pending' : wakeAgent ? 'active' : 'manual';
    const auditHint = (connected ? 'Queue' : 'Copy') + ' a read-only critique request for up to five visible elements. No screenshot is sent.';
    for (const control of [auditHere,auditMenu]) {
      control.dataset.tip = auditHint;
      control.setAttribute('aria-description',auditHint);
    }
    connection.setAttribute('aria-description','Agent status and pickup options');
    const task = pending?.operation === 'Review' ? (pending.brief === auditBrief ? auditScope() : 'Critique') :
      pending?.operation === 'Implement' ? 'Code changes' : pending?.operation;
    setText(channelState,task || (outstanding ? 'Check previous work' : canRecover ? 'Recovery available' :
      !connected ? 'Local editing only' : wakeAgent?.monitor ? 'Notifications only' : ''));
    setText(nextStep,outstanding && !pending ? recovery :
      canRecover ? 'Paste the reconnect request in the original chat.' :
      !connected ? 'Start a new session for agent replies.' :
      pending ? (queued && !copyPrompt.hidden ? 'Paste the code in the original chat.' : '') :
      pickupEnd && !wakeAgent ? 'Ask the original chat to resume listening, or use a pickup code.' :
      shortWait ? 'After this shorter wait, requests stay queued for manual pickup.' : '');
    renderTimers();
    if (reviewDialog.open) reviewDialog.updateDelivery?.();
    requestTitle.hidden = !pending;
    if (pending) setText(requestTitle,task + (pending.operation === 'Review' ? ' · Read-only' :
      pending.operation === 'Implement' ? '' : ' · Preview only'));
    for (const control of tasks.querySelectorAll('button:not([role=combobox])'))
      control.setAttribute('aria-description',feedbackDestination());
    const status = pending ? 'Check request in Agent' : outstanding ? recovery : wakeAgent ? listenerLabel.textContent : '';
    brand.classList.toggle('waiting',!!status);
    brand.classList.toggle('pending',!!pending || outstanding);
    brand.dataset.tip = status ? status+' / '+hints.Minimize : hints.Minimize;
    if (status) brand.setAttribute('aria-description',status);
    else brand.removeAttribute('aria-description');
  }
  function resetAgent(message = '', retain = false, tone = '') {
    if (browsing) {
      browsing = false;
      transient = undefined;
      original = false;
      if (target) render();
    }
    if (pending) wakeAgent?.(false);
    const resume = handoff && !original && cursor && (target || elements().length);
    feedbackEvidence = handoff = pending = undefined;
    if (resume) render();
    variants.hidden = false;
    if (!retain && !(highlightedFinding && !message && !pending && selected() && partsNow().includes(highlightedFinding.item.key))) {
      highlightedFinding = undefined;
      findingBox.hidden = true;
      variants.replaceChildren();
    }
    reportFeedback(message, tone);
    savedRequest.hidden = true;
    savedRequest.onclick = null;
    queued = false;
    cancel.hidden = copyPrompt.hidden = true;
    tasks.hidden = false;
    include.inert = referencePreview.inert = addReference.disabled = false;
    protectedText = undefined;
    typeLock.disabled = wordingLock.disabled = brief.disabled = colorLock.disabled = spacingLock.disabled = false;
    sync();
  }
  function textDraft(target,draft) {
    const segments = marks.get(target)?.segments || [];
    if (!draft.copy ||
        !target || transient ||
        !/^(a|button|h[1-6]|p|span|label|li|strong|small|div)$/.test(target.localName) ||
        target.isContentEditable || target.closest('[aria-live],[role="textbox"],[data-private]') ||
        !segments.length) return;
    const edits = [];
    for (const [i,value] of Object.entries(draft.copy)) {
      if (!segments[i]) return;
      const {node,source,last} = segments[i];
      if (node.parentNode !== target || node.data !== last || value !== last || source === last ||
          ![source,last].every(v => v.trim() && v.length <= 1200 && !/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v))) return;
      edits.push({segment:Number(i)+1,before:source,after:last});
    }
    if (target.childNodes.length === 1) return {before:edits[0].before,after:edits[0].after};
    return edits;
  }
  // Consent applies to the displayed edit on this target for one critique.
  function refreshWording() {
    const checked = [...wordingOptions.querySelectorAll('input:checked')].map(box => box.edit);
    wordingOptions.replaceChildren();
    if (agent.hidden || pending || !cursor || original || transient) return;
    for (const [i,node] of partsNow().entries()) {
      const patch = patchAt(history[cursor],i);
      if (!patch.copy || !(node instanceof HTMLElement)) continue;
      const text = textDraft(node,patch);
      const name = area ? 'Target '+(i+1)+' wording' : 'Wording';
      if (!text || target && wordingLock.checked) {
        make(wordingOptions,'small',{textContent:name+' stays local. Check text eligibility and locks.'});
        continue;
      }
      const label = make(wordingOptions,'label');
      const box = make(label,'input',{type:'checkbox'});
      box.edit = {node,i,text};
      box.checked = checked.some(edit => edit.node === node && edit.i === i &&
        JSON.stringify(edit.text) === JSON.stringify(text));
      const lines = make(label,'span');
      make(lines,'strong',{textContent:'Include '+name.toLowerCase()+' in this critique'});
      for (const [key,value] of wordingRows(text)) make(lines,'span',{textContent:key+': '+value});
    }
  }
  function wordingRows(text) {
    return [text].flat().flatMap(({segment,before,after}) => {
      const suffix = segment ? ' '+segment : '';
      return [['Original wording'+suffix,before],['New wording'+suffix,after]];
    });
  }
  function styleValues(preview) {
    const styles = getComputedStyle(target);
    const keys = [...paintKeys(styles), 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
      'font-size', 'line-height', 'text-align'];
    if (/grid|flex/.test(styles.display)) keys.push('row-gap', 'column-gap');
    if (preview) keys.push(...corners,'font-weight');
    return Object.fromEntries(keys.map(key => [key, styles.getPropertyValue(key)]));
  }
  function isLocked(key) {
    if (key.endsWith('color')) return colorLock.checked;
    if (/gap|padding/.test(key)) return spacingLock.checked;
    return /^(font-|line-height|letter-spacing|text-align)/.test(key) && typeLock.checked;
  }
  const equivalent = (key, a, b) => key.endsWith('color') ?
    !!a && !!b && !!parseColorLiteral(a) && parseColorLiteral(a) === parseColorLiteral(b) : a === b;

  // Snapshot primitive values once, before the first preview writes to any member.
  function intentStyles(node) {
    if (!(node instanceof HTMLElement)) return {};
    const css = getComputedStyle(node);
    const keys = [...padding,...corners,...borders,...edges.map(s => 'border-'+s+'-color'),
      'width','height','row-gap','column-gap','border-style','opacity','color','background-color',
      'flex-direction','align-items','justify-content','font-size','font-weight','line-height','letter-spacing','text-align'];
    return Object.fromEntries(keys.map(key => [key,css.getPropertyValue(key)]));
  }
  function matchesStyle(key, actual, wanted) {
    if (actual === wanted) return true;
    if (['align-items','justify-content'].includes(key) && /^flex-(start|end)$/.test(wanted))
      return actual === wanted.replace('flex-','flow-');
    if (/^border(?:-(top|right|bottom|left))?-width$/.test(key) && /^\d+(\.\d+)?px$/.test(wanted)) {
      const px = parseFloat(wanted);
      const snapped = px && Math.max(1,Math.floor(px*devicePixelRatio))/devicePixelRatio;
      return actual.endsWith('px') && Math.abs(parseFloat(actual)-snapped) < 0.001;
    }
    if (key.endsWith('color')) return equivalent(key,actual,wanted);
    return /^-?\d+(?:\.\d+)?px$/.test(actual) && /^-?\d+(?:\.\d+)?px$/.test(wanted) && Math.abs(parseFloat(actual)-parseFloat(wanted)) <= 0.02;
  }
  const previewBounds = part => {
    const r = boundsOf(part);
    return [r.x,r.y,r.width,r.height].map(Math.round);
  };
  const scrollContext = () => scrollX || scrollY ? {scroll:[Math.round(scrollX),Math.round(scrollY)]} : {};
  const labelFor = key => key[0].toUpperCase() + key.slice(1).replaceAll('-',' ');
  const asDraft = patches => target ? patches[0] : {batch:patches};

  function reviewDesign() {
    if (cursor && (!baseline || baseline.width !== innerWidth || baseline.height !== innerHeight))
      return say(baseline ? 'Return to '+baseline.width+' × '+baseline.height+' px before sending this draft.' : 'Select the target again.');
    const dialog = reviewDialog;
    dialog.replaceChildren();
    dialog.setAttribute('aria-label',reviewDraft.getAttribute('aria-label'));
    make(dialog,'h2',{textContent:dialog.getAttribute('aria-label')});
    const scope = make(dialog,'p');
    dialog.append(expiryNotice);
    const parts = partsNow();
    const draft = history[cursor];
    const patches = target ? [draft] : draft.batch || parts.map(() => ({}));
    const id = crypto.randomUUID();
    const toggle = (parent,name,checked = true) => {
      const row = make(parent,'label');
      const input = make(row,'input',{type:'checkbox',checked,onchange:() => update(true)});
      make(row,'span',{textContent:name});
      return input;
    };
    const initialNotes = includedNotes();
    const localComments = items.filter(item=>parts.includes(item.mark.key)).length;
    const privacy = make(dialog,'small',{className:'sharing'});
    privacy.hidden = !localComments;
    const groups = parts.map((part,i) => {
      const block = make(dialog,'section');
      const name = (i+1) + '. ' + (part instanceof HTMLElement ? instanceName(part) : 'Area');
      const check = parts.length > 1 ? toggle(block,name) : null;
      const changes = make(block,'div');
      const patch = patches[i], fields = new Map();
      for (const key of Object.keys(patch)) {
        if (key !== 'copy' && matchesStyle(key,baseline.values[i][key],patch[key])) continue;
        const label = corners.includes(key) ? 'Radius' : key.startsWith('border-') ? 'Border' :
          padding.includes(key) ? 'Padding' : key === 'copy' ? 'Wording' : labelFor(key);
        if (!fields.has(label)) fields.set(label,[]);
        fields.get(label).push(key);
      }
      const choices = [];
      for (const [label,keys] of fields) {
        const text = label === 'Wording';
        const blocked = text ? !textDraft(part,patch) || wordingLock.checked : keys.some(isLocked);
        const input = toggle(changes,label,!blocked);
        input.disabled = blocked;
        if (blocked) make(changes,'small',{textContent:text && !wordingLock.checked ?
          'Private or unsupported text stays local.' : 'Locked. Go back to unlock this change.'});
        else if (text) {
          for (const [name,value] of wordingRows(textDraft(part,patch))) {
            make(changes,'small',{textContent:name});
            make(changes,'div',{textContent:value});
          }
        } else {
          const pairs = keys.map(k => baseline.values[i][k] + ' → ' + patch[k]);
          if ((keys.length === 1 && label === labelFor(keys[0])) || (keys.length === 4 && uniform(pairs))) {
            make(changes,'div',{textContent:pairs[0]});
          } else keys.forEach((k,j) => make(changes,'div',{textContent:labelFor(k)+' · '+pairs[j]}));
        }
        choices.push({input,keys});
      }
      const warning = make(block,'small',{className:'needs-input',id:'needs-input-'+i,textContent:'Needs input'});
      if (check) {
        check.checked = !Object.keys(draft).length || fields.size > 0 || initialNotes.some(n => n.number === i+1);
        check.onchange = () => { refreshNotes(isIncluded); update(true); };
      }
      block.hidden = !check && !fields.size;
      if (check && !(part instanceof HTMLElement) && part.gap?.text) make(changes,'small',{textContent:part.gap.text});
      return {check,changes,choices,warning};
    });
    const composer = make(dialog,'label',{textContent:'Additional instructions',className:'composer'});
    const instruction = make(composer,'textarea',{rows:2,maxLength:brief.maxLength,value:brief.value});
    instruction.setAttribute('aria-label','Additional instructions');
    instruction.placeholder = cursor ? 'Optional guidance for included targets' : 'What should change?';
    instruction.oninput = () => { brief.value = instruction.value; update(false); };
    const isIncluded = i => groups[i].check?.checked ?? true;
    refreshNotes(isIncluded);
    scope.after(composer,privacy,include);
    const intent = group(dialog,'design-intent');
    composer.after(intent);
    const flexible = toggle(intent,'Use preview styles as a guide',false);
    const currentOnly = toggle(intent,'Preserve layouts at other breakpoints',false);
    flexible.onchange = currentOnly.onchange = () => update(false);
    include.onchange = ()=>update(false);
    const instructions = make(dialog,'div',{className:'instructions'});
    const extra = make(dialog,'details',{open:!!(target && reference) || [colorLock,spacingLock,typeLock,wordingLock].some(el=>el.checked)});
    make(extra,'summary',{textContent:'Target and constraints'});
    const details = make(extra,'dl');
    const status = make(dialog,'small',{role:'status'});
    composer.after(status);
    const actions = group(dialog,'','row review-actions');
    button(actions,'Back',() => dialog.close());
    const copyRequest = action(actions,'Copy request',() => confirm(false),'copy',connected ? 'copy-request' : 'primary');
    const send = connected && trackPickup(action(actions,'Queue for agent',
      (_,automatic) => confirm(true,automatic),'send','primary'));
    let reviewed, issue, missing;
    dialog.updateDelivery = () => {
      if (!connected) return;
      if (!reviewed || reviewed.json.length > 3000) return;
      const size = reviewed.json.length;
      const text = (wakeAgent ? (wakeAgent.monitor ? 'Chat will be notified. Pickup is still required.' : 'Automatic pickup until '+localTime(wakeAgent.until,true)+'.') :
        'A pickup code will be copied. Paste it in the original agent chat.') +
        (size > 2500 ? ' Request size ' + size + ' / 3,000' : '');
      if (status.textContent !== text) status.textContent = text;
    };
    function project(redraw) {
      issue = '';
      missing = 0;
      flexible.parentElement.hidden = true;
      const fail = reason=>{ issue = reason; };
      if (/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(brief.value) || route !== location.href || parts.some(stale) || pending || original || transient ||
          (baseline && cursor && (baseline.width !== innerWidth || baseline.height !== innerHeight))) return;
      const indexes = [], included = [], excluded = [];
      const notes = includedNotes(), briefText = brief.value.trim();
      if (notes.some(n=>!n.number || !n.text.trim() || /[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(n.text)))
        return fail('Check shared comments for unsupported characters.');
      for (const [i,{changes,choices,warning}] of groups.entries()) {
        const enabled = isIncluded(i);
        changes.inert = !enabled;
        const take = {}, leave = {};
        for (const {input,keys} of choices) {
          const dest = enabled && input.checked ? take : leave;
          for (const key of keys) dest[key] = patches[i][key];
        }
        included.push(take);
        excluded.push(leave);
        const ready = Object.keys(take).length || briefText || notes.some(n => n.number === i+1);
        warning.hidden = !enabled || !!ready;
        const check = groups[i].check;
        if (!warning.hidden) {
          missing++;
          check?.setAttribute('aria-describedby',warning.id);
        } else check?.removeAttribute('aria-describedby');
        if (enabled) indexes.push(i);
      }
      if (redraw && cursor) render(asDraft(included));
      if (missing) return fail(localComments ? 'Add instructions or include a comment for each target.' :
        parts.length > 1 ? 'Add instructions or deselect targets that need input.' : 'Add instructions or select a change.');
      if (!indexes.length) return;
      const selectedNotes = notes.filter(n => indexes.includes(n.number-1))
        .map(n => ({...n,number:indexes.indexOf(n.number-1)+1}));
      const locked = target ? Object.fromEntries(Object.entries(intentStyles(target)).filter(([k]) => isLocked(k))) : {};
      if (target && cursor && Object.entries(locked).some(([k,v])=>baseline.values[0][k] !== v))
        return fail('This preview changes a protected value. Exclude the conflicting edit or unlock the property.');
      const targets = [];
      for (const i of indexes) {
        const part = parts[i], bounds = previewBounds(part), number = targets.length+1;
        if (bounds[2] < 1 || bounds[3] < 1) return fail('Target '+(i+1)+' has no visible size. Restore it or exclude it.');
        if (!(part instanceof HTMLElement)) {
          const source = part.gap?.source;
          targets.push({number,kind:'area',bounds,...(part.path ? {anchor:part.path} : {}),
            ...(part.gap ? {gap:part.gap.text} : {}),...(source ? {container:describe(source.owner)} : {})});
          continue;
        }
        const path = scopedPath(part);
        if (path.length > 500 || targets.some(t => t.path === path)) return fail('Choose distinct elements or select a parent instead.');
        if (!briefText && !notes.some(n => n.number === i+1) && path.split(' > ').length === 16 && /^[a-z0-9(): >-]+$/.test(path) && document.querySelectorAll(path).length > 1)
          return fail('Several elements share this path. Describe which one to change in Additional instructions.');
        const {copy,...after} = included[i], before = {};
        const text = copy && textDraft(part,included[i]);
        if (copy && !text) return fail('Wording changed or is private. Exclude it and check the target.');
        const actual = getComputedStyle(part);
        for (const [key,value] of Object.entries(after)) {
          if (!matchesStyle(key,actual.getPropertyValue(key),value)) return fail('Target '+(i+1)+' overrides '+key+'. Adjust or exclude that change.');
          before[key] = baseline.values[i][key];
        }
        // Only collapse four identical sides when both states are unambiguous.
        for (const [key,fields] of [['border-radius',corners],['border-width',borders],['padding',padding]]) {
          const from = uniform(fields.map(k => before[k])), to = uniform(fields.map(k => after[k]));
          if (!from || !to) continue;
          before[key] = from;
          after[key] = to;
          for (const k of fields) { delete before[k]; delete after[k]; }
        }
        targets.push({number,kind:'element',bounds,path,before,after,...(text ? {text} : {})});
      }
      const hasStyles = targets.some(t=>t.after && Object.keys(t.after).length);
      flexible.parentElement.hidden = !hasStyles;
      const q = {id,operation:'Implement',width:innerWidth,height:innerHeight,...scrollContext(),brief:briefText,targets,locked,
        ...(hasStyles && flexible.checked ? {styleGuide:true} : {}),
        ...(currentOnly.checked ? {viewportOnly:true} : {}),
        ...(wordingLock.checked ? {keepWording:true} : {}),
        ...(selectedNotes.length ? {notes:selectedNotes} : {}),...(target && reference ? {reference:{...reference}} : {})};
      const remaining = excluded.some(p => Object.keys(p).length) ? asDraft(excluded) : undefined;
      return {q,indexes,remaining,evidence:localEvidence(indexes.map(i=>parts[i]))};
    }
    function update(redraw) {
      reviewed = project(redraw);
      const q = reviewed?.q;
      // Compare the exact reviewed text with a fresh projection on confirmation.
      if (q) reviewed.json = JSON.stringify(q);
      const size = reviewed?.json.length ?? 0;
      copyRequest.disabled = !q;
      if (connected) {
        send.disabled = !q || size > 3000;
        send.hidden = size > 3000;
        copyRequest.className = send.hidden ? 'primary' : 'copy-request';
      }
      const count = groups.filter((_,i)=>isIncluded(i)).length;
      scope.textContent = (target ? elementName(target) : count+' of '+parts.length+' included') +
        (missing ? ' / '+missing+(missing === 1 ? ' needs input' : ' need input') : connected ? ' / Implement' : ' / Clipboard only');
      privacy.textContent = shared.size+' of '+localComments+' comments included';
      instructions.replaceChildren();
      details.replaceChildren();
      dialog.updateDelivery();
      if (!q || !connected || size > 3000) status.textContent = !q ? (issue || (groups.every(g=>g.check && !g.check.checked) ? 'Choose at least one target.' :
        cursor ? 'Select a change that the page can display. Check locks and overridden styles.' : 'Add instructions or include a comment for a selected target.')) :
        !connected ? 'Paste the reviewed request in chat.' :
        'Too large to send. Copy the request or include fewer changes.';
      if (!q) return;
      for (const [label,value] of requestRows(q,true)) {
        if (label === 'Instruction') continue;
        if (label.startsWith('Comment ')) {
          make(instructions,'strong',{textContent:label});
          make(instructions,'div',{textContent:value});
        } else {
          make(details,'dt',{textContent:labelFor(label)});
          make(details,'dd',{textContent:value});
        }
      }
    }
    function confirm(deliver, expectedPickup = false) {
      dialog.close();
      const current = project(false);
      if (!reviewed || !current || current.evidence !== reviewed.evidence ||
          (deliver && (reviewed.json.length > 3000 || !connected)) || JSON.stringify(current.q) !== reviewed.json) {
        return say('Selection or preview changed. Review again.');
      }
      const {q,indexes,remaining} = reviewed;
      if (deliver) {
        handoff = {indexes,remaining,approved:reviewed.evidence};
        pending = q;
        if (q.keepWording) protectedText = target.textContent;
        queueRequest(false,expectedPickup);
        openInspector('Agent');
      }
      if (!deliver) copyRequestData(q);
    }
    dialog.offline = () => {
      if (send) send.remove();
      actions.append(copyRequest);
      copyRequest.className = 'primary';
      update(false);
    };
    dialog.onclose = () => {
      dialog.updateDelivery = dialog.offline = dialog.onclose = null;
      agent.before(expiryNotice);
      include.onchange = null;
      reviewChanges.after(include);
      refreshNotes();
      if (!pending && cursor && !original && selected()) render();
      dialog.replaceChildren();
    };
    update(true);
    dialog.showModal();
  }

  function retainCopy(request) {
    const retry = async () => {
      const copied = await copyRequestData(request);
      if (savedRequest.onclick !== retry) return;
      savedRequest.hidden = !!copied;
      if (copied) savedRequest.onclick = null;
    };
    savedRequest.onclick = retry;
    savedRequest.hidden = false;
  }
  function copyRequestData(q) {
    const title = q.operation === 'Implement' ? 'Implementation request' :
      q.operation === 'Review' ? 'Read-only critique' : q.operation+' · '+q.count+' preview'+(q.count === 1 ? '' : 's')+' only';
    const data = requestRows(q).map(([key,value]) => {
      const quoted = key === 'Instruction' || key.startsWith('Comment ') || key.includes('wording') && key !== 'Keep wording';
      return key+': '+(quoted ? JSON.stringify(value) : value);
    });
    return exportContext(title,data.join('\n'));
  }
  function requestRows(q,detailsOnly = false,formatStyles = JSON.stringify) {
    const rows = [['Viewport',q.width + ' × ' + q.height + ' px']];
    if (q.scroll) rows.push(['Page scroll (x, y)',q.scroll.join(', ')+' px']);
    if (q.styleGuide) rows.push(['Style intent','Use preview styles as a guide. Respect locked properties.']);
    if (q.viewportOnly) rows.push(['Responsive scope','Preserve layouts at other breakpoints.']);
    if (q.brief) rows.push(['Instruction',q.brief]);
    const parts = q.targets || q.regions || [{number:1,path:q.path,bounds:q.bounds,text:q.text}];
    const inlineBounds = !detailsOnly && parts.length > 1 && parts.some(item=>item.bounds);
    if (inlineBounds) rows.push(['Bounds','[x,y,width,height] in viewport px']);
    for (const item of parts) {
      const suffix = inlineBounds && item.bounds ? ' ['+item.bounds.join(',')+']' : '';
      rows.push(['Target '+item.number,(item.path || 'Area')+suffix]);
      if (item.bounds && !inlineBounds) rows.push(['Bounds (x, y, w, h)',item.bounds.join(', ')+' px']);
      if (item.draft && Object.keys(item.draft).length) rows.push(['Preview',formatStyles(item.draft)]);
      if (item.anchor) rows.push(['Anchor',item.anchor]);
      if (item.gap) rows.push(['Measured gap',item.gap]);
      if (item.container) rows.push(['Layout container',item.container]);
      if (!detailsOnly) {
        if (item.text) rows.push(...wordingRows(item.text));
        for (const [k,v] of Object.entries(item.after || {})) rows.push([k,item.before[k]+' → '+v]);
      }
      for (const note of q.notes || []) if (note.number === item.number) rows.push(['Comment for target '+item.number,note.text]);
    }
    if (q.values && Object.keys(q.values).length) rows.push(['Current styles',formatStyles(q.values)]);
    if (q.draft && Object.keys(q.draft).length) rows.push(['Preview',formatStyles(q.draft)]);
    if (Array.isArray(q.locked)) {
      if (q.locked.length) rows.push(['Keep',q.locked.join(', ')]);
    } else for (const [k,v] of Object.entries(q.locked)) rows.push(['Keep '+k,v]);
    if (q.keepWording) rows.push(['Keep wording','Yes']);
    for (const [k,v] of Object.entries(q.reference || {})) rows.push(['Reference '+k,v]);
    return rows;
  }

  function localEvidence(nodes) {
    return JSON.stringify(nodes.map(node => node instanceof HTMLElement ?
      [verifier.evidence(node),intentStyles(node)] : null));
  }

  function suspendPreview() {
    const parts = partsNow();
    if (innerWidth !== pending.width || innerHeight !== pending.height ||
        Math.round(scrollX) !== (pending.scroll?.[0] ?? 0) || Math.round(scrollY) !== (pending.scroll?.[1] ?? 0)) return false;
    if (!original) {
      for (const [i,item] of pending.targets.entries()) {
        if (previewBounds(parts[handoff.indexes[i]]).some((v,j) => v !== item.bounds[j])) return false;
        if (item.kind === 'element') {
          const css = getComputedStyle(parts[handoff.indexes[i]]);
          if (Object.entries(item.after).some(([key,value])=>!matchesStyle(key,css.getPropertyValue(key),value))) return false;
        }
        if (item.text && !textDraft(parts[handoff.indexes[i]],patchAt(history[cursor],handoff.indexes[i]))) return false;
      }
      if (cursor) {
        original = true;
        render();
      }
    }
    return pending.targets.every((item,i) => {
      if (item.kind === 'area') return !stale(parts[handoff.indexes[i]]);
      const node = parts[handoff.indexes[i]];
      if (scopedPath(node) !== item.path) return false;
      if (item.text) {
        if (node.isContentEditable || node.closest('[aria-live],[role="textbox"],[data-private]')) return false;
        for (const edit of [item.text].flat()) {
          const part = marks.get(node)?.segments?.[(edit.segment ?? 1)-1];
          if (!part || part.node.parentNode !== node || part.node.data !== edit.before) return false;
        }
      }
      const actual = getComputedStyle(node);
      return Object.entries({...item.before,...pending.locked}).every(([k,v]) => actual.getPropertyValue(k) === v);
    });
  }

  function focusPart(key) {
    if (area && area.active !== key) {
      if (area.active instanceof HTMLElement) area.lastEdited = area.active;
      area.active = key;
      area.rect = boundsOf(key);
      activate(marks.get(key));
      individual = true;
      buildControls();
      if (!(key instanceof HTMLElement) && !controls.hidden) switchPane('Comments');
      sync();
    }
    if (key instanceof HTMLElement) {
      key.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
    place(sideFor(boundsOf(key)));
    refresh();
  }

  function forgetResult() {
    resultSummary = '';
    verifier.forget();
    checkResult.hidden = true;
    if (results.open) results.close();
    results.replaceChildren();
  }

  function cleanPage() {
    return connected && verifier.available() && !pending && !transient && route === location.href &&
      (!cursor || original) && [...sheet.cssRules].every(rule => !rule.style.length) &&
      partsNow().every(owner => (marks.get(owner)?.segments || []).every(part =>
        part.node.parentNode === owner && part.node.data === part.source));
  }

  async function checkImplementation() {
    if (pending || mode || transient) return say('Finish the current request or selection first.');
    if (cursor && !original) {
      original = true;
      render();
    }
    results.replaceChildren();
    const top = group(results,'result-title','row');
    const heading = make(top,'div',{className:'field-heading'});
    make(heading,'h2',{textContent:resultLabel()});
    helpTip(heading,'How verification works','Live compares the rendered page with approved changes. Review areas and written instructions manually.');
    icon(button(top,'',() => results.close()),'exit','Close results',true);
    const status = make(results,'p',{role:'status',textContent:'Checking the rendered page…'});
    if (outstanding) make(results,'p',{textContent:'The agent has not confirmed completion. This check only compares the current page. Check the original chat before requesting more changes.'});
    if (resultSummary) make(results,'p',{textContent:resultSummary});
    const finish = button(results,'Finish review',async ()=>{
      finish.disabled = true;
      const cleared = await window.polishUpControl('forget-result').catch(()=>false);
      if (!finish.isConnected) return;
      if (!cleared) {
        finish.disabled = false;
        status.textContent = 'Could not clear this review. Try again after resizing.';
        return;
      }
      forgetResult();
      if (feedback.dataset.result) reportFeedback('');
      inspect.focus({preventScroll:true});
      say('Review closed. Page unchanged.',2400,'success');
    },'primary');
    finish.setAttribute('aria-description','Remove this comparison from Live without changing the page.');
    if (results.open) results.close();
    checkResult.disabled = true;
    let reports;
    try {
      reports = cleanPage() || verifier.manualOnly() ? await verifier.check(matchesStyle) : [];
    } catch {
      reports = [{status:'Unable to verify',reason:'The page changed. Check again.',rows:[]}];
    }
    checkResult.disabled = !!pending || !!mode || !!transient;
    if (!status.isConnected || results.open) return;
    results.showModal();
    if (!cleanPage() && !verifier.manualOnly()) {
      status.textContent = 'Unable to verify. Restore the original page first.';
      return;
    }
    const checks = reports.flatMap(report => report.rows);
    status.textContent = (cursor ? 'Preview paused. ' : '') + (verifier.reloaded() ? 'Reloaded page' : 'Current page') + ' at ' + innerWidth + ' × ' + innerHeight + ' px' +
      (checks.length ? ' · '+checks.filter(row => row.match).length+' of '+checks.length+' checks matched' : '');
    if (verifier.manualOnly()) {
      status.textContent = 'This request had no exact text or style values to compare. Check the page, then finish the review.';
      make(results,'p',{textContent:'Finish review clears this result and leaves the page unchanged.'});
      results.append(finish);
      return;
    }
    make(results,'small',{textContent:'Only the listed values are checked. Test actions and other screen sizes separately. Finish review removes this comparison.'});
    for (const [i,report] of reports.entries()) {
      const block = make(results,'section');
      const title = group(block,'','row');
      make(title,'strong',{textContent:report.label || 'Target '+(i+1)});
      const state = report.status === 'Matched' ? 'matched' : report.status === 'Differences found' ? 'different' : 'review';
      make(title,'span',{textContent:report.status,className:state});
      if (report.reason) make(block,'p',{textContent:report.reason});
      for (const row of report.guide || []) {
        make(block,'p',{textContent:labelFor(row.key)+' · Guide '+row.value+' · Actual '+row.actual});
      }
      if (report.reselect) {
        if (target && !cursor) button(block,'Use selected '+elementName(target).toLowerCase(),() => {
          if (verifier.bind(i,target)) return checkImplementation();
          status.textContent = 'Choose the original element with the same ID, type and surrounding role.';
        });
        else make(block,'small',{textContent:'Close results, select the element and choose Verify changes.'});
      }
      if (!report.rows.length) continue;
      const selected = new Map();
      const differences = report.rows.filter(row => !row.match);
      const matched = report.rows.filter(row => row.match);
      const rowText = row => row.name + ': expected ' + row.expected + ', observed ' + row.actual;
      for (const row of differences) {
        const line = make(block,'label');
        const box = make(line,'input',{type:'checkbox',checked:false});
        const values = make(line,'span');
        make(values,'strong',{textContent:labelFor(row.name)});
        make(values,'span',{textContent:'Original '+row.before+' · Approved '+row.expected});
        make(values,'span',{textContent:'Actual '+row.actual,className:'different'});
        selected.set(box,row);
      }
      if (matched.length) {
        const list = make(block,'details');
        make(list,'summary',{textContent:matched.length+' matched'});
        for (const row of matched) make(list,'p',{textContent:labelFor(row.name)+' · '+row.before+' → '+row.expected+' · Actual '+row.actual});
      }
      if (differences.length && report.node) {
        const width = innerWidth, height = innerHeight;
        const evidence = localEvidence([report.node]), location = scopedPath(report.node);
        const position = JSON.stringify(scrollContext());
        let message, copyOnly;
        const prepare = action(block,'Prepare feedback',() => {
          if (width !== innerWidth || height !== innerHeight) return status.textContent = 'Viewport changed. Check again.';
          if (!valid(report.node) || !cleanPage() || JSON.stringify(scrollContext()) !== position ||
              localEvidence([report.node]) !== evidence || scopedPath(report.node) !== location)
            return status.textContent = 'Page changed. Check again.';
          if (copyOnly) {
            results.close();
            return exportContext('Visual differences','Target '+(i+1)+': '+location+'\n'+message);
          }
          results.close();
          choose(report.node);
          if (target !== report.node || stale(target)) return say('Selection changed. Check again.');
          brief.value = message;
          openInspector('Agent');
          brief.focus();
        },'notes');
        prepare.disabled = true;
        for (const box of selected.keys()) box.onchange = () => {
          const lines = [...selected].filter(([box]) => box.checked).map(([,r]) => rowText(r));
          message = 'Check these differences at '+width+' \u00d7 '+height+' px.\n'+lines.join('\n');
          copyOnly = message.length > 480 || cursor || brief.value.trim() || note.value.trim();
          icon(prepare,copyOnly ? 'copy' : 'notes',copyOnly ? 'Copy feedback' : 'Prepare feedback');
          prepare.disabled = !lines.length;
        };
      }
    }
    if (innerWidth > 500 && !area && !cursor) {
      const mobile = action(results,'Check mobile overflow',async () => {
        const before = [innerWidth,innerHeight], preset = current;
        mobile.disabled = true;
        status.textContent = 'Checking mobile width…';
        let outcome = 'Unable to verify mobile overflow.';
        try {
          if (await window.polishUpControl('mobile') && await verifier.settle([]) && innerWidth <= 390 && cleanPage()) {
            const amount = verifier.pageOverflow();
            outcome = 'Mobile · '+innerWidth+' px · '+(amount ? amount+' px horizontal overflow' : 'No page overflow');
          }
        } catch {
          outcome = 'Mobile check interrupted.';
        } finally {
          const restored = await window.polishUpControl(preset).catch(() => false) && await verifier.settle([]) &&
            before[0] === innerWidth && before[1] === innerHeight;
          status.textContent = restored ? outcome : 'Viewport changed. Restore the original size before checking again.';
          mobile.disabled = false;
        }
      },'mobile');
      make(results,'small',{textContent:'Temporarily resizes the page. Skip if resizing resets your app.'});
    }
    results.append(finish);
  }

  function includedNotes() {
    const parts = partsNow();
    return [...shared].map(item => ({number:parts.indexOf(item.mark.key)+1, mark:item.mark.id, text:item.text}));
  }

  // Only queue visible targets. Leave the visual judgment to the reviewer.
  function auditView(_,automatic) {
    if (mode || pending || outstanding || resizing || transient || history.length > 1 || brief.value.trim() || note.value.trim() ||
        shared.size || variants.childElementCount)
      return say('Finish the current selection, draft or feedback before starting an audit.');
    const candidates = [], paths = new Set();
    if (reference) return say('Clear the style reference before starting an audit.');
    const regions = 'section,article,header,nav,aside,footer,[role=region]';
    for (const selector of [regions,'h1,h2,button,a[href],[role=button]','main']) {
      for (const node of document.querySelectorAll(selector)) {
        if (!valid(node) || node.closest('[data-private],[contenteditable],[aria-hidden=true],[inert]') ||
            node.querySelector('[data-private],[contenteditable]') ||
            (selector === regions && node.querySelector(regions)) ||
            candidates.some(other=>other.contains(node) || node.contains(other))) continue;
        const r = rect(node);
        // An edge sliver cannot establish what the user actually saw.
        if (Math.min(innerWidth,r.right)-Math.max(0,r.left) < Math.min(12,r.width) ||
            Math.min(innerHeight,r.bottom)-Math.max(0,r.top) < Math.min(12,r.height)) continue;
        if (node.checkVisibility && !node.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
        const x = (Math.max(0,r.left)+Math.min(innerWidth,r.right))/2;
        const y = (Math.max(0,r.top)+Math.min(innerHeight,r.bottom))/2;
        if (x <= 0 || y <= 0 || x >= innerWidth || y >= innerHeight ||
            !node.contains(hitAt(x,y)) || getComputedStyle(node).opacity === '0') continue;
        const path = scopedPath(node);
        if (paths.has(path) || path.length > 500) continue;
        candidates.push(node);
        paths.add(path);
        if (candidates.length === 5) break;
      }
      if (candidates.length === 5) break;
    }
    if (!candidates.length) return say('No distinct visible targets. Mark a region for Critique.');
    chooseAreas(candidates,candidates[0]);
    // Deep DOM paths can exceed the transport limit even without a user brief.
    if (candidates.some((node,i)=>partsNow()[i] !== node)) return;
    if (connected && area) {
      const probe = {...feedbackRequest('Review',[],new Map()),brief:auditBrief};
      while (probe.targets.length > 1 && JSON.stringify(probe).length > 3000) probe.targets.pop();
      if (probe.targets.length < candidates.length) chooseAreas(candidates.slice(0,probe.targets.length),candidates[0]);
    }
    openInspector('Agent');
    // Audit is always read-only. Keep its brief out of editable implementation intent.
    submit('Review',false,auditBrief,automatic);
  }

  function selectedWording(operation) {
    const wording = new Map();
    if (operation === 'Review') {
      const parts = partsNow();
      for (const box of wordingOptions.querySelectorAll('input:checked')) {
        const {node,i,text} = box.edit;
        if (node !== parts[i] || target && wordingLock.checked ||
            JSON.stringify(textDraft(node,patchAt(history[cursor],i))) !== JSON.stringify(text))
          return;
        wording.set(node,text);
      }
    }
    return wording;
  }
  function feedbackRequest(operation,selectedNotes,wording) {
    const describeDraft = patch => Object.fromEntries(Object.entries(patch).filter(([key])=>key !== 'copy'));
    const draft = area ? {} : operation === 'Review' ? describeDraft(history[cursor]) : history[cursor];
    const values = target ? styleValues(operation !== 'Review') : {};
    function geometry(node) {
      const bounds = previewBounds(node);
      return bounds[2] > 0 && bounds[3] > 0 ? {bounds} : {};
    }
    const locked = Object.keys(values).filter(isLocked);
    const request = { id: crypto.randomUUID(), operation, path:target ? scopedPath(target) : path, width: innerWidth, height: innerHeight,
      ...(operation === 'Review' ? scrollContext() : {}),
      ...(target && operation === 'Review' ? geometry(target) : {}),
      ...(wording.has(target) ? {text:wording.get(target)} : {}),
      ...(target && wordingLock.checked ? {keepWording:true} : {}),
      ...(selectedNotes.length ? {notes:selectedNotes} : {}), ...(reference && target ? {reference} : {}),
      brief: brief.value.trim() || (area && operation === 'Review' ? 'Critique the selected targets for usability, clarity and visual hierarchy.' : ''), draft, values, locked,
      count: operation === 'Explore' ? Number(count.value) : Number(operation === 'Refine') };
    if (area) {
      const mixed = area.parts.some(p => p instanceof HTMLElement);
      request.path = mixed ? 'selection' : 'areas';
      request[mixed ? 'targets' : 'regions'] = area.parts.map((part,i) => part instanceof HTMLElement ?
        { kind: 'element', number: i + 1, path: scopedPath(part), ...geometry(part),
          ...(wording.has(part) ? {text:wording.get(part)} : {}),
          ...(cursor ? {draft:describeDraft(patchAt(history[cursor],i))} : {}) } : ({
        ...(mixed ? {kind:'area'} : {}), number: i + 1, bounds:previewBounds(part), anchor: part.path, gap: part.gap?.text,
      }));
    }
    return request;
  }
  function showFeedbackDetails() {
    inspectedFeedback = undefined;
    critiqueContent.replaceChildren();
    if (!critiqueDetails.open || critiqueDetails.hidden) {
      if (inspectOperation.value !== 'Review') inspectOperation.showValue('Review');
      return;
    }
    const operation = inspectOperation.hidden ? 'Review' : inspectOperation.value;
    const wording = selectedWording(operation);
    if (!wording || partsNow().some(stale)) {
      critiqueContent.textContent = 'Selection changed. Review the targets again.';
      return;
    }
    const request = feedbackRequest(operation,includedNotes(),wording);
    if (request.count) make(critiqueContent,'strong',{textContent:
      request.count === 1 ? 'One preview' : request.count+' previews'});
    inspectedFeedback = request;
    const size = JSON.stringify(request).length;
    if (connected && size > 3000)
      make(critiqueContent,'strong',{textContent:size+' of 3000 characters. Shorten the request or choose Copy full request.'});
    const styles = values => Object.entries(values).map(([key,value])=>key+': '+value).join('\n');
    for (const [label,value] of requestRows(request,false,styles)) {
      make(critiqueContent,'strong',{textContent:label});
      make(critiqueContent,'span',{textContent:value});
    }
  }
  function submit(operation,copy = false,reviewBrief = '',expectedPickup = false) {
    if (outstanding && (operation === 'Implement' || connected && !copy)) {
      say(recovery,8000,'warning');
      return reportFeedback(recovery,'warning');
    }
    if (resizing || pending || original || transient || (['Refine','Explore'].includes(operation) && !canPropose(history[cursor]))) return say('Return to the style draft first.');
    if (area ? !['Review','Implement'].includes(operation) || area.parts.some(stale) : stale(target)) return say('Select a current target.');
    const selectedNotes = includedNotes();
    if (selectedNotes.length > 5 || [...shared].some(item => !items.includes(item) || outdated(item.mark)) ||
        selectedNotes.some(n => !n.number || !n.mark || !n.text.trim() || n.text.length > 800) ||
        [brief.value,...selectedNotes.map(n=>n.text)].some(text => /[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(text))) {
      shared.clear();
      refreshNotes();
      return resetAgent('Check the selected comments and remove unsupported control characters.');
    }
    if (area && [typeLock,wordingLock,colorLock,spacingLock].some(input=>input.checked) && operation === 'Implement') {
      return say('Single-element locks are active. Clear the locks or return to the single element first.');
    }
    const wording = selectedWording(operation);
    if (!wording) return resetAgent('Wording changed. Check the text before sharing.');
    const feedbackRequestData = operation === 'Implement' ? null : feedbackRequest(operation,selectedNotes,wording);
    if (reviewBrief && operation === 'Review') feedbackRequestData.brief = reviewBrief;
    if (!reviewBrief && critiqueDetails.open && feedbackRequestData && inspectedFeedback?.operation === operation &&
        JSON.stringify({...feedbackRequestData,id:inspectedFeedback.id}) !== JSON.stringify(inspectedFeedback)) {
      showFeedbackDetails();
      return reportFeedback('The request changed. Check the updated details and choose again.','warning');
    }
    wordingOptions.replaceChildren();
    resetAgent('', true);
    if (target && wordingLock.checked) {
      protectedText = target.textContent;
      if (protectedText.length > 1200) return resetAgent('Select a shorter text block to protect wording.');
    }
    if (operation === 'Implement') return reviewDesign();
    pending = feedbackRequestData;
    if (pending.targets) {
      const paths = pending.targets.filter(t => t.kind === 'element').map(t => t.path);
      if (new Set(paths).size !== paths.length || paths.some(p => p.length > 500)) {
        return resetAgent('These elements cannot be distinguished. Select their containers instead.');
      }
    }
    queueRequest(copy,expectedPickup);
  }
  function queueRequest(copy = false,expectedPickup = false) {
    if (!connected || copy) {
      const request = pending;
      resetAgent('', true);
      return copyRequestData(request);
    }
    variants.hidden = true;
    if (JSON.stringify(pending).length > 3000) {
      pending = undefined;
      return resetAgent('Request too large. Shorten it or choose Copy full request.', false, 'error');
    }
    if (pending.operation !== 'Implement') feedbackEvidence = localEvidence(partsNow());
    pickupEnd = '';
    queued = true;
    icon(cancel,'exit','Cancel request');
    const request = pending;
    const showPickup = () => {
      if (pending !== request || !queued) return;
      reportFeedback('Still queued. Copy the pickup code to continue in chat.', 'warning');
      copyPrompt.hidden = false;
      updateConnection();
    };
    // A suspended tab may resume before the host's stop notification arrives.
    if (wakeAgent?.until <= Date.now()) {
      wakeAgent('timeout');
      expectedPickup = true;
    }
    if (wakeAgent) {
      reportFeedback(wakeAgent.monitor ? 'Notifying chat…' : '');
      setTimeout(showPickup, 5000);
    } else if (expectedPickup) {
      // The wait ended during this gesture. Keep the item, leave the clipboard alone.
      copyPrompt.hidden = false;
      reportFeedback('Automatic pickup ended. Your request is queued. Copy the pickup code to continue in chat.', 'warning');
    } else {
      copyPrompt.hidden = false;
      reportFeedback('Copying pickup code…');
      void copyPickup(request,true);
    }
    wakeAgent?.(pending.id);
    cancel.hidden = false;
    include.inert = referencePreview.inert = addReference.disabled = true;
    tasks.hidden = typeLock.disabled = wordingLock.disabled = brief.disabled = colorLock.disabled = spacingLock.disabled = true;
    sync();
  }
  function positionFinding() {
    if (!highlightedFinding) return;
    const {card,item} = highlightedFinding;
    findingBox.hidden = !!mode || variants.hidden || !card.isConnected ||
      !partsNow().includes(item.key) || outdated(item);
    if (findingBox.hidden || panel.hidden || agent.hidden) return;
    const r = boundsOf(item.key);
    const left = Math.max(0,r.left), top = Math.max(0,r.top);
    const width = Math.min(innerWidth,r.right)-left, height = Math.min(innerHeight,r.bottom)-top;
    if (width <= 0 || height <= 0) {
      findingBox.hidden = true;
      return;
    }
    const b = screenRect(new DOMRect(left,top,width,height));
    findingBox.classList.toggle('above', b.top + b.height + 32 > workspace.innerHeight);
    const right = b.left + b.width;
    findingLabel.style.right = (right - Math.max(84,Math.min(right,workspace.innerWidth-6)))+'px';
    Object.assign(findingBox.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});
  }

  function showFindings(findings,keys) {
    for (const [index,finding] of findings.entries()) {
      const key = keys[finding.number-1], item = marks.get(key);
      const card = make(variants,'section',{className:'critique'});
      const kind = labelFor(finding.kind);
      const title = make(card,'strong');
      const category = make(card,'small',{textContent:kind});
      const position = partsNow().indexOf(key)+1;
      function highlight() {
        highlightedFinding?.card.classList.remove('highlighted');
        highlightedFinding = {card,item};
        card.classList.add('highlighted');
        findingLabel.textContent = 'Target '+position;
        findingLabel.setAttribute('aria-label','Go to finding '+(index+1)+' for target '+position);
        positionFinding();
      }
      card.onpointermove = event => {
        if (event.pointerType === 'mouse' && highlightedFinding?.card !== card) highlight();
      };
      card.addEventListener('focusin',highlight);
      if (!highlightedFinding) highlight();
      const label = () => {
        const repeated = findings.filter(other=>other.number === finding.number);
        title.textContent = 'Target '+position+' / '+item.name+
          (repeated.length > 1 ? ' · '+(repeated.indexOf(finding)+1)+' of '+repeated.length : '');
        card.setAttribute('aria-label',title.textContent+', '+category.textContent);
      };
      label();
      make(card,'p',{textContent:finding.evidence});
      make(card,'p',{textContent:finding.impact});
      make(card,'p',{textContent:finding.suggestion});
      const actions = make(card,'div',{className:'row'});
      function locate() {
        if (outdated(item)) {
          say('Target changed. Select it again.');
          return false;
        }
        focusPart(key);
        highlight();
        return true;
      }
      action(actions,'Show target',locate,'locate');
      if (item.element) button(actions,'Try change',()=>{
        if (!locate()) return;
        if (area && !individual) setScope(true);
        openInspector('Edit');
        say(finding.suggestion,8000);
      });
      const save = action(actions,'Save as comment',() => {
        if (items.length >= 20) return say('Remove a comment first.');
        if (!locate()) return;
        pinItem(item);
        if (!item.saved) return;
        const text = [kind+': '+finding.evidence,finding.impact,finding.suggestion].join('\n');
        items.push({mark:item,description:summary(),text,checked:false});
        label();
        refreshNotes();
        list();
        sync();
        save.disabled = true;
        icon(save,'apply','Saved');
        say('Saved locally. Choose Include comments to share it.', 4200, 'success');
      },'commentPlus');
      const dismiss = icon(button(card,'',() => {
        const next = card.nextElementSibling || card.previousElementSibling;
        const undo = action(variants,'Undo dismissal',()=>{
          undo.replaceWith(card);
          highlight();
          dismiss.focus({preventScroll:true});
        },'undo');
        card.replaceWith(undo);
        if (highlightedFinding?.card === card) {
          highlightedFinding = undefined;
          findingBox.hidden = true;
        }
        (next?.querySelector('button') || undo).focus({preventScroll:true});
      },'dismiss'),'exit','Dismiss',true);
    }
  }

  function auditScope() {
    const count = pending.targets?.length ?? pending.regions?.length ?? 1;
    return 'View audit (' + count + (count === 1 ? ' target)' : ' targets)');
  }

  function present(result) {
    const keys = partsNow();
    const scope = pending?.operation === 'Review' && pending.brief === auditBrief ? auditScope() + '. ' : '';
    resetAgent('Agent replied. ' + scope + result.message);
    if (agent.hidden || panel.hidden) say('Open Agent to see the reply.');
    else if (ui.activeElement !== brief) feedback.scrollIntoView({block:'nearest'});
    if (result.findings?.length) showFindings(result.findings,keys);
    if (!result.options.length) return;
    const base = history[cursor];
    const options = [];
    const reviewedNode = target;
    const reviewedContent = JSON.stringify(verifier.evidence(target));
    function stillCurrent() {
      if (target === reviewedNode && !stale(target) && JSON.stringify(verifier.evidence(target)) === reviewedContent) return true;
      resetAgent('The target changed. Ask for fresh options.');
      return false;
    }
    function show(option) {
      if (option && !stillCurrent()) return;
      original = false;
      browsing = !!option;
      transient = option ? {...base,...option.styles} : undefined;
      render();
      for (const el of options) el.setAttribute('aria-pressed',String(el.option === option));
      adopt.disabled = !option;
      if (!option) {
        if (history.length === 1) {
          detach();
          baseline = undefined;
        }
        buildControls();
      }
    }
    function choice(label,option) {
      const el = button(variants,label,() => show(option));
      el.option = option;
      el.setAttribute('aria-pressed',String(!option));
      options.push(el);
    }
    choice('Previous draft');
    for (const option of result.options) choice(option.label,option);
    const actions = make(variants,'div',{className:'row'});
    const adopt = action(actions,'Use option',() => {
      if (!browsing || original) return say('Return to Preview first.');
      if (!stillCurrent()) return;
      const patch = transient;
      browsing = false;
      commitPatch(patch);
      buildControls();
      say('Added to draft. Edit or review the change.');
    },'apply','primary');
    adopt.disabled = true;
    action(actions,'Dismiss options',() => {
      show();
      resetAgent();
    },'exit');
    if (result.options.length === 1) show(result.options[0]);
    if (result.idea) {
      const idea = make(variants,'section',{className:'critique'});
      make(idea,'strong',{textContent:'Design idea · not previewed'});
      make(idea,'p',{textContent:result.idea});
      action(idea,'Review idea',()=>{
        if (!stillCurrent()) return;
        const next = brief.value.trim().endsWith(result.idea) ? brief.value :
          [brief.value.trim(),result.idea].filter(Boolean).join('\n');
        if (next.length > brief.maxLength) return say('Shorten your instructions before adding this idea.');
        show();
        brief.value = next;
        brief.dispatchEvent(new Event('input'));
        submit('Implement');
      },'Review');
    }
  }
  clear();
  if (verifier.reloaded()) say('Page reloaded. Check the result and agent chat before retrying.');
  // Only the browser controller retains this handle. Never expose a host command to the page.
  return async (cmd, data) => {
    if (cmd === 'outstanding') {
      outstanding = true;
      updateConnection();
      say(recovery,8000,'warning');
      return;
    }
    if (cmd === 'resolved') {
      outstanding = false;
      if (handoff?.claimed) cancelRequest();
      forgetResult();
      updateConnection();
      say('Previous work checked. Review changes before sending again.');
      return;
    }
    if (cmd === 'status') {
      if (!connected) return 'expired';
      if (!pending) return wakeAgent?.monitor ? 'monitoring' : wakeAgent ? 'listening' : 'idle';
      if (queued) return 'queued';
      return handoff && !handoff.claimed ? 'claiming' : 'claimed';
    }
    if (cmd === 'stop-wait') {
      if (wakeAgent && wakeAgent.token === data.token) wakeAgent(data.reason);
      return;
    }
    if (cmd === 'reconnect') {
      if (connected || pending || outstanding || reviewDialog.open) return false;
      connected = true;
      pickupEnd = '';
      expiresAt = data.until;
      reconnectUntil = undefined;
      expiryNotice.hidden = true;
      reviewDialog.setAttribute('aria-label','Review code changes');
      useClipboard();
      reportFeedback('');
      sync();
      say('Reconnected. Review and send when ready.',3200,'success');
      return true;
    }
    if (cmd === 'recoverable' || (cmd === 'expire' && data?.recoverable)) {
      expiryNotice.hidden = false;
      reconnectUntil = data.until;
      const until = localTime(data.until);
      expiryNotice.textContent = 'Request reconnection from Agent status before '+until+'.';
      if (cmd === 'recoverable') return updateConnection();
    }
    if (cmd === 'expire') wakeAgent?.(false);
    if (cmd === 'expiring') {
      if (connected) {
        expiryNotice.textContent = 'Agent connection expires within 5 minutes. Local editing stays available.';
        expiryNotice.hidden = false;
        updateConnection();
        if (panel.hidden && (pending || cursor || brief.value.trim())) say(expiryNotice.textContent,8000);
      }
      return;
    }
    if (cmd === 'expire') {
      if (!data?.recoverable) reconnectUntil = undefined;
      if (!connected) {
        expiryNotice.hidden = true;
        updateConnection();
        if (!savedRequest.hidden) reportFeedback('Connection ended. You can still copy the unsent request.');
        return;
      }
      const unsent = pending && queued ? pending : null;
      const uncertain = pending && !unsent;
      expiryNotice.hidden = !data?.recoverable;
      forgetResult();
      connected = false;
      if (reviewDialog.open) reviewDialog.offline?.();
      useClipboard();
      const message = uncertain ? 'Connection expired. Check the agent chat before retrying.' :
        unsent ? 'Connection expired before pickup. Copy the request from Agent.' :
        data?.recoverable ? '' : 'Connection expired. Copy requests for chat or restart Live.';
      resetAgent(message, true, 'warning');
      if (unsent) retainCopy(unsent);
      if (panel.hidden || agent.hidden) say(message || expiryNotice.textContent, 6000, 'warning');
      return;
    }
    if (cmd === 'wait') {
      if (!connected || wakeAgent) return false;
      if (data.until <= Date.now()) return 'timeout';
      if (route !== location.href) return 'navigation';
      if (pending) return pending.id;
      listenerLabel.textContent = data.monitor ? 'Chat monitor' : 'Agent listening';
      pickupEnd = '';
      return new Promise(resolve=>{
        wakeAgent = ready=>{
          pickupEnd = ready === 'timeout' ? 'Wait ended' : ready === 'disconnected' ? 'Pickup interrupted' : ready === 'stopped' ? 'Stopped' : '';
          wakeAgent = undefined;
          updateConnection();
          resolve(ready);
        };
        wakeAgent.token = data.token;
        wakeAgent.until = data.until;
        wakeAgent.monitor = data.monitor;
        updateConnection();
      });
    }
    if (!pending || route !== location.href ||
        (area ? area.parts.some(stale) : stale(target))) return null;
    if (protectedText !== undefined && target.textContent !== protectedText) {
      resetAgent('Protected wording changed. Select again.');
      return null;
    }
    if (pending.operation !== 'Implement' && (cmd === 'claim' || cmd === 'claimed' || cmd === 'reply')) {
      const entries = pending.targets || pending.regions || [pending];
      if (feedbackEvidence !== localEvidence(partsNow())) {
        resetAgent('The page changed. Review the preview before asking again.');
        return null;
      }
      if (innerWidth !== pending.width || innerHeight !== pending.height ||
          (pending.operation === 'Review' && (Math.round(scrollX) !== (pending.scroll?.[0] ?? 0) ||
            Math.round(scrollY) !== (pending.scroll?.[1] ?? 0))) ||
          entries.some((entry,i)=>entry.path && entry.path !== scopedPath(partsNow()[i])) ||
          entries.some((entry,i)=>entry.bounds && previewBounds(partsNow()[i]).some((v,j)=>v !== entry.bounds[j]))) {
        resetAgent('Selection moved. Review the request again.');
        return null;
      }
    }
    if (cmd === 'claim') return !data || data === pending.id ? pending : null;
    if (data.id !== pending.id) return null;
    if (cmd === 'failed') {
      outstanding = false;
      if (handoff?.paused && suspendPreview()) original = false;
      resetAgent('Pickup failed. Check the selection and send again.',true,'error');
      return true;
    }
    if (cmd === 'claimed' || (cmd === 'remember' && pending.operation === 'Implement')) {
      queued = false;
      copyPrompt.hidden = true;
      updateConnection();
      icon(cancel,'exit','Stop waiting for reply');
    }
    if (cmd === 'claimed') {
      if (pending.operation === 'Implement') {
        if (!handoff.snapshot || !suspendPreview() || handoff.evidence !== localEvidence(handoff.nodes)) return null;
        verifier.remember(handoff.snapshot,handoff.nodes);
        outstanding = true;
        handoff = {indexes:handoff.indexes,remaining:handoff.remaining,claimed:true};
        updateConnection();
        checkResult.hidden = true;
        reportFeedback('Preview paused during implementation.');
      } else reportFeedback('');
      return true;
    }
    if (pending.operation === 'Implement') {
      if (cmd === 'remember') {
        if (handoff.approved !== localEvidence(handoff.indexes.map(i=>partsNow()[i]))) {
          resetAgent('The approved preview changed. Review the selection again.');
          return null;
        }
        handoff.paused = !original;
        if (!suspendPreview()) {
          resetAgent('Page or preview changed. Review the selection before sending again.');
          return null;
        }
        const request = pending;
        const parts = partsNow();
        const nodes = handoff.indexes.map(i => parts[i]);
        const evidence = localEvidence(nodes);
        const snapshot = await verifier.capture(request,nodes);
        if (pending !== request || !connected || route !== location.href || nodes.some(stale)) return null;
        if (evidence !== localEvidence(nodes)) return null;
        Object.assign(handoff,{snapshot,nodes,evidence});
        return JSON.stringify(snapshot);
      }
      if (data.result?.outcome === 'implemented') outstanding = false;
      if (cmd === 'cancel' || data.result?.outcome === 'blocked') forgetResult();
      if (cmd === 'cancel') resetAgent('Canceled by agent. ' + recovery, true);
      else if (cmd === 'reply') {
        if (data.result.outcome === 'implemented') {
          const { remaining } = handoff;
          resultSummary = data.result.message;
          if (!remaining) brief.value = '';
          discard();
          showResultAction();
          if (remaining) {
            history.push(remaining);
            cursor = 1;
            original = true;
            render();
          }
          reportFeedback(data.result.message + (verifier.manualOnly() ?
            ' Review the result on the page.' : ' Use Verify changes to compare the result.') +
            (remaining ? ' Use Preview to revisit excluded changes.' : ''));
          feedback.dataset.result = 'true';
        } else resetAgent('Agent blocked. ' + data.result.message + ' ' + recovery, true, 'error');
      } else return null;
      return true;
    }
    if (original) return null;
    if (cmd === 'reply') present(data.result);
    else if (cmd === 'cancel') { resetAgent('', true); say('Agent canceled the request',2400); }
    else return null;
    return true;
  };
}
